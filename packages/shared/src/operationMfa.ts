import { shallowRef } from 'vue';
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { actions, describeOperation, type Action } from './operationMfaContent';

interface PendingOperation {
    label: string;
    help: string;
    merchantId?: string;
    merchantName?: string;
    accountId?: string;
    invalid: boolean;
    done: (value?: string) => void;
}

export const operationPrompt = shallowRef<PendingOperation>();
let targetMerchant: { merchantId: string; merchantName?: string } | undefined;
let generation = 0;

/** 页面关闭时撤销本地待确认操作，迟到的首轮响应不能重新唤起弹窗。 */
export function cancelOperationMfa() {
    generation++;
    operationPrompt.value?.done();
    targetMerchant = undefined;
}

/** 仅用于提示操作对象，服务端从真实路径和会话独立判定归属。 */
export function showOperationMerchant(merchant?: { merchantId: string; merchantName?: string }) {
    cancelOperationMfa();
    if (merchant) targetMerchant = { merchantId: merchant.merchantId, merchantName: merchant.merchantName };
}

function describeTarget(config: InternalAxiosRequestConfig, action: Action, merchant: string | undefined, english: boolean) {
    const url = config.url || '';
    const body = typeof config.data === 'string' && config.data ? JSON.parse(config.data) : config.data;
    const account = url.match(/\/accounts\/(\d+)\//)?.[1] || body?.accountId;
    const id = url.match(/\/(?:merchant-keys|merchants)\/([^/]+)\//)?.[1] || merchant;
    const name = targetMerchant && id === targetMerchant.merchantId ? targetMerchant.merchantName : '';
    return {
        ...describeOperation(action, config.params?.keyType || body?.keyType, config.params?.enabled, english),
        merchantId: id,
        merchantName: name,
        accountId: account ? String(account) : undefined,
    };
}

declare module 'axios' {
    export interface AxiosRequestConfig {
        operationGeneration?: number;
    }
}

function clearHeaders(config?: InternalAxiosRequestConfig) {
    config?.headers.delete('X-Operation-Ticket');
    config?.headers.delete('X-Operation-Code');
}

/**
 * 仅处理两个后台的专用 428 挑战。网络异常、业务拒绝、会话过期都不重试。
 * 原请求已经过服务端参数校验，只有输入本人的动态码才提交第二次。
 */
export function installOperationMfa(client: AxiosInstance, locale: () => string, merchantId?: () => string | undefined) {
    client.interceptors.request.use((config) => {
        if (config.operationGeneration === undefined) config.operationGeneration = generation;
        return config;
    });
    client.interceptors.response.use((response) => {
        const guarded = response.config.headers.has('X-Operation-Ticket');
        clearHeaders(response.config);
        if (guarded && response.config.operationGeneration !== generation) {
            throw new Error(locale().startsWith('en') ? 'Target changed. Refresh to check the result.' : '操作对象已切换，请刷新核对结果。');
        }
        return response;
    }, async (error): Promise<AxiosResponse> => {
        const config: InternalAxiosRequestConfig | undefined = error.config;
        clearHeaders(config);
        if (error.response?.status !== 428 || !config || !/^\/(admin|merchant)\//.test(config.url || '')) throw error;
        const body = error.response.data;
        const challenge = body instanceof Blob ? JSON.parse(await body.text()) : body;
        if (challenge?.code !== 'OPERATION_MFA' || !Object.hasOwn(actions, challenge.action)) throw error;
        const english = locale().toLowerCase().startsWith('en');
        const cancelled = english ? 'Operation cancelled.' : '操作已取消。';
        if (challenge.status === 'LOCKED') {
            throw new Error(english ? 'MFA is locked or unavailable. Contact your administrator.' : '验证器已锁定或不可用，请稍后重试或联系管理员。');
        }
        if (!['REQUIRED', 'INVALID'].includes(challenge.status) || !/^[\w-]{43}$/.test(challenge.ticket)) {
            throw new Error(english ? 'Confirmation expired. Start again.' : '操作验证已过期，请重新发起。');
        }
        if (config.operationGeneration !== generation) throw new Error(cancelled);
        if (operationPrompt.value) throw new Error(english ? 'Finish the current verification first.' : '请先完成当前验证。');
        const code = await new Promise<string | undefined>((resolve) => {
            operationPrompt.value = {
                ...describeTarget(config, challenge.action as Action, merchantId?.(), english),
                invalid: challenge.status === 'INVALID',
                done: (value) => {
                    operationPrompt.value = undefined;
                    resolve(value);
                },
            };
        });
        if (!code || config.operationGeneration !== generation) throw new Error(cancelled);
        config.headers.set('X-Operation-Ticket', challenge.ticket);
        config.headers.set('X-Operation-Code', code);
        try {
            return await client.request(config);
        } finally {
            clearHeaders(config);
        }
    });
}
