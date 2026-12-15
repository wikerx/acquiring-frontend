import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { createDuplicateSubmissionGuard } from './submissionGuard';
export * from './brand';
export * from './operationMfa';
export { integrationMaterialName } from './operationMfaContent';
export * from './useMaterialPreview';
export { default as OperationMfaDialog } from './components/OperationMfaDialog.vue';
export { default as PrivateImage } from './components/PrivateImage.vue';
export { default as ImagePicker } from './components/ImagePicker.vue';
export { default as ChannelDisplay } from './components/ChannelDisplay.vue';
export * from './amount';
export * from './refund';
export { default as RefundFields } from './components/RefundFields.vue';
export * from './dateTime';
export * from './paymentBrand';
export * from './transactionPresentation';
export * from './transactionStagePresentation';
export * from './currencyPresentation';
export * from './merchantProfileOptions';
export { default as PaymentLogoGroup } from './components/PaymentLogoGroup.vue';
export { default as PaymentLogoMark } from './components/PaymentLogoMark.vue';
export { default as PaymentMethodDisplay } from './components/PaymentMethodDisplay.vue';
export { default as TransactionTypeDisplay } from './components/TransactionTypeDisplay.vue';
export { default as TransactionStatusDisplay } from './components/TransactionStatusDisplay.vue';
export { default as TransactionStageStatusDisplay } from './components/TransactionStageStatusDisplay.vue';
export { default as TransactionStageStatusSelect } from './components/TransactionStageStatusSelect.vue';
export { default as CurrencyAmountPills } from './components/CurrencyAmountPills.vue';
export { default as CurrencyAmountDisplay } from './components/CurrencyAmountDisplay.vue';
export { default as CurrencyDisplay } from './components/CurrencyDisplay.vue';
export { default as ExchangeRateDisplay } from './components/ExchangeRateDisplay.vue';
export { default as PercentageRateDisplay } from './components/PercentageRateDisplay.vue';
export { default as DirectionTag } from './components/DirectionTag.vue';
export { default as MerchantIdentityDisplay } from './components/MerchantIdentityDisplay.vue';
export { default as VexraBrandLogo } from './components/VexraBrandLogo.vue';
export { default as SettlementVoucher } from './components/SettlementVoucher.vue';
export { default as AnalyticsChart } from './components/AnalyticsChart.vue';
export { default as AnalyticsMonitoringAvailability } from './components/AnalyticsMonitoringAvailability.vue';
export { default as AnalyticsPaymentPerformance } from './components/AnalyticsPaymentPerformance.vue';
export { default as TableRowActions } from './components/TableRowActions.vue';
export * from './tableRowActions';
export * from './transactionAnalytics';
export * from './settlementVoucher';
export * from './settlementVoucherPdf';
export * from './disputeEventFee';
export * from './disputeAlertBrand';
export * from './transactionFeeFacts';
export * from './feeStatementWorkbook';
export * from './transactionFeeMessages';
export { default as TransactionFeeBreakdown } from './components/TransactionFeeBreakdown.vue';
export * from './useTransactionFeeStatement';
export * from './submissionGuard';

declare module 'axios' {
    export interface AxiosRequestConfig {
        skipAuth?: boolean;
    }

    export interface InternalAxiosRequestConfig {
        skipAuth?: boolean;
    }
}

export interface CommonResult<T> {
    code: string;
    message: string;
    data: T;
}

export interface PageQuery {
    pageNo?: number;
    pageSize?: number;
}

export interface PageResult<T> {
    total: number;
    pageNo: number;
    pageSize: number;
    pages: number;
    records: T[];
}

export interface AuthAccount {
    accountId: number;
    userId: number;
    merchantUserId?: number | null;
    appCode: string;
    loginAccount: string;
    realName: string;
    nickname?: string | null;
    avatarVersion?: string | null;
    mobile?: string | null;
    phone?: string | null;
    phoneNumber?: string | null;
    telephone?: string | null;
    email?: string | null;
    pendingEmail?: string | null;
    mail?: string | null;
    emailAddress?: string | null;
    deptName?: string | null;
    departmentName?: string | null;
    dept?: string | null;
    department?: string | null;
    postName?: string | null;
    createdAt?: string | null;
    createTime?: string | null;
    createdTime?: string | null;
    gmtCreate?: string | null;
    roleNames?: string[] | null;
    roleName?: string | null;
    roles?: string[] | null;
    merchantId?: string | null;
    timezone?: string | null;
    merchantAdmin?: boolean;
    status: number;
}

export interface AuthProfileUpdateRequest {
    nickname: string;
    mobile?: string | null;
    email: string;
    mfaCode?: string;
}

export interface AuthPasswordChangeRequest {
    oldPassword: string;
    newPassword: string;
}

export interface PasswordResetRequest {
    merchantId?: string;
    loginAccount: string;
    verifyCodeId: string;
    verifyCode: string;
    locale?: 'zh-CN' | 'en-US';
}

export interface PasswordResetRequestResponse {
    requestId: string;
    expireSeconds: number;
    message: string;
}

export interface PasswordResetEmailVerifyRequest {
    requestId: string;
    emailCode: string;
}

export interface PasswordResetMfaVerifyRequest {
    requestId: string;
    actionToken: string;
    totpCode: string;
}

export interface PasswordResetVerifyResponse {
    nextStep: 'MFA' | 'RESET_PASSWORD' | 'ADMIN_SUPPORT' | 'MERCHANT_SUPPORT';
    actionToken?: string | null;
    expireSeconds: number;
    message: string;
}

export interface PasswordResetConfirmRequest {
    requestId: string;
    resetToken: string;
    newPassword: string;
}

export interface PasswordResetConfirmResponse {
    message: string;
}

export interface EmailVerificationVerifyRequest {
    requestId: string;
    emailCode: string;
}

export interface EmailVerificationVerifyResponse {
    nextStep: 'SET_PASSWORD' | 'COMPLETED';
    actionToken?: string | null;
    expireSeconds: number;
    message: string;
}

export interface AccountActivationCompleteRequest {
    requestId: string;
    actionToken: string;
    newPassword: string;
}

export interface AccountActivationCompleteResponse {
    message: string;
}

export interface AuthMenu {
    id: number;
    parentId: number;
    menuCode: string;
    menuName: string;
    menuType: string;
    routePath?: string;
    componentPath?: string;
    permissionCode?: string;
    icon?: string;
    redirect?: string;
    visible?: number;
    keepAlive?: number;
    externalLink?: number;
    sortNo?: number;
    children: AuthMenu[];
}

export interface AuthLoginResponse {
    accessToken?: string | null;
    tokenType?: string | null;
    expiresIn?: number | null;
    expireAt?: string | null;
    account?: AuthAccount | null;
    menus?: AuthMenu[] | null;
    roles?: string[];
    permissions?: string[];
    loginStatus?: 'SUCCESS' | 'MFA_REQUIRED' | string;
    mfaRequired?: boolean;
    mfaChallengeType?: 'BIND_REQUIRED' | 'VERIFY_REQUIRED' | 'RESET_BIND_REQUIRED' | 'LOCKED' | string;
    loginTicket?: string | null;
    loginTicketExpireAt?: string | null;
    mfaPolicy?: 'OPTIONAL' | 'REQUIRED' | 'EXEMPT' | string;
    mfaStatus?: 'NOT_ENABLED' | 'PENDING_BIND' | 'ENABLED' | 'RESET_REQUIRED' | 'EXEMPT' | 'LOCKED' | 'DISABLED' | string;
    mfaLockedUntil?: string | null;
}

export interface LoginRequest {
    loginAccount: string;
    password: string;
    merchantId?: string;
    verifyCodeId?: string;
    verifyCode?: string;
}

export interface AuthVerifyCodeSendResponse {
    verifyCodeId: string;
    receiverType: 'CAPTCHA' | 'SMS' | 'EMAIL' | 'TOTP';
    maskedReceiver: string;
    captchaImage?: string | null;
    expireSeconds: number;
}

export interface AuthMfaBindInfoResponse {
    mfaType: 'TOTP' | string;
    mfaStatus: string;
    issuer: string;
    accountLabel: string;
    otpauthUri: string;
    digits: number;
    periodSeconds: number;
    maskedLoginAccount: string;
    loginTicketExpireAt?: string | null;
}

export interface AuthMfaBindConfirmRequest {
    loginTicket: string;
    totpCode: string;
}

export interface AuthMfaVerifyRequest {
    loginTicket: string;
    totpCode: string;
}

export interface AuthSession {
    account: AuthAccount;
    menus: AuthMenu[];
    roles?: string[];
    permissions: string[];
}

export type SessionReader = () => AuthSession | null;
export type UnauthorizedHandler = () => void;
export type LocaleReader = () => string;
export type ErrorMessageResolver = (error: unknown) => string;

export interface BrowserSessionOptions {
    csrfCookieName: string;
}

export class BusinessResultError extends Error {
    public readonly resultCode: string;

    public constructor(resultCode: string, message: string) {
        super(message);
        this.name = 'BusinessResultError';
        this.resultCode = resultCode;
    }
}

/**
 * 返回不包含请求头、报文或响应体的安全诊断类别。
 */
export function safeErrorType(error: unknown): string {
    if (axios.isAxiosError(error)) {
        return error.response?.status ? `Http${error.response.status}` : 'NetworkError';
    }
    return error instanceof Error && error.name ? error.name : 'UnknownError';
}

/**
 * 返回可展示给用户的受控错误文案，避免直接渲染 Axios 原始异常或响应内容。
 */
export function userFacingErrorMessage(error: unknown, fallback: string): string {
    if (error && typeof error === 'object' && 'friendlyMessage' in error) {
        const friendlyMessage = (error as { friendlyMessage?: unknown }).friendlyMessage;
        if (typeof friendlyMessage === 'string' && friendlyMessage.trim()) {
            return friendlyMessage;
        }
    }
    if (error instanceof BusinessResultError && error.message.trim()) {
        return error.message;
    }
    return fallback;
}

export interface AuthAwareAxiosRequestConfig<D = unknown> extends AxiosRequestConfig<D> {
    skipAuth?: boolean;
}

export interface IdleLogoutOptions {
    readSession: SessionReader;
    onIdle: UnauthorizedHandler;
    timeoutMs?: number;
}

const DEFAULT_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'click', 'scroll', 'touchstart'] as const;

function createRequestId(): string {
    const randomPart = Math.random().toString(36).slice(2, 10).toUpperCase();
    return `WEB${Date.now()}${randomPart}`;
}

export function createHttpClient(
    baseURL: string,
    onUnauthorized: UnauthorizedHandler,
    readLocale?: LocaleReader,
    resolveErrorMessage?: ErrorMessageResolver,
    browserSession?: BrowserSessionOptions,
): AxiosInstance {
    const client = axios.create({
        baseURL,
        timeout: 15000,
        withCredentials: true,
    });
    const submissionGuard = createDuplicateSubmissionGuard(readLocale);

    client.interceptors.request.use((config) => {
        submissionGuard.acquire(config);
        if (typeof FormData !== 'undefined' && config.data instanceof FormData && config.timeout === 15000) config.timeout = 90000;
        config.headers['X-Request-Id'] = config.headers['X-Request-Id'] || createRequestId();
        if (browserSession) {
            config.headers['X-Auth-Mode'] = 'cookie';
            const csrfToken = readCookie(browserSession.csrfCookieName);
            if (csrfToken) {
                config.headers['X-CSRF-Token'] = csrfToken;
            }
        }
        const locale = readLocale?.();
        if (locale) {
            config.headers['Accept-Language'] = locale;
        }
        return config;
    });

    client.interceptors.response.use(
        (response) => {
            submissionGuard.release(response.config);
            return response;
        },
        (error) => {
            submissionGuard.release(error.config);
            if (error.response?.status === 401) {
                onUnauthorized();
            }
            if (resolveErrorMessage) {
                error.friendlyMessage = resolveErrorMessage(error);
            }
            return Promise.reject(error);
        },
    );

    return client;
}

function readCookie(name: string): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const encodedName = `${encodeURIComponent(name)}=`;
    const cookie = document.cookie
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(encodedName));
    if (!cookie) {
        return '';
    }
    try {
        return decodeURIComponent(cookie.slice(encodedName.length));
    } catch {
        return '';
    }
}

export function setupIdleLogout(options: IdleLogoutOptions): () => void {
    if (typeof window === 'undefined') {
        return () => undefined;
    }
    const timeoutMs = options.timeoutMs ?? DEFAULT_IDLE_TIMEOUT_MS;
    let lastActiveAt = Date.now();
    let hasActiveSession = false;
    let timer: number | undefined;

    const clearTimer = () => {
        if (timer) {
            window.clearTimeout(timer);
            timer = undefined;
        }
    };
    const schedule = () => {
        clearTimer();
        const hasSession = Boolean(options.readSession());
        if (!hasSession) {
            hasActiveSession = false;
            timer = window.setTimeout(checkIdle, 5000);
            return;
        }
        if (!hasActiveSession) {
            hasActiveSession = true;
            lastActiveAt = Date.now();
        }
        const remainingMs = Math.max(timeoutMs - (Date.now() - lastActiveAt), 0);
        timer = window.setTimeout(checkIdle, remainingMs);
    };
    const markActive = () => {
        lastActiveAt = Date.now();
        schedule();
    };
    const checkIdle = () => {
        const hasSession = Boolean(options.readSession());
        if (!hasSession) {
            schedule();
            return;
        }
        if (!hasActiveSession) {
            hasActiveSession = true;
            lastActiveAt = Date.now();
            schedule();
            return;
        }
        if (Date.now() - lastActiveAt >= timeoutMs) {
            options.onIdle();
            clearTimer();
            return;
        }
        schedule();
    };
    const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible') {
            checkIdle();
        }
    };

    ACTIVITY_EVENTS.forEach((eventName) => window.addEventListener(eventName, markActive, { passive: true }));
    document.addEventListener('visibilitychange', handleVisibilityChange);
    schedule();

    return () => {
        clearTimer();
        ACTIVITY_EVENTS.forEach((eventName) => window.removeEventListener(eventName, markActive));
        document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
}

export function resolveFriendlyRequestMessage(
    error: unknown,
    locale: string = 'zh-CN',
): string {
    const isChinese = !locale.toLowerCase().startsWith('en');
    const defaultMessage = isChinese ? '请求暂时失败，请稍后重试。' : 'The request failed. Please try again later.';
    if (!error || typeof error !== 'object') {
        return defaultMessage;
    }
    const axiosLikeError = error as {
        code?: string;
        message?: string;
        response?: {
            status?: number;
            data?: {
                message?: string;
            };
        };
    };
    const backendMessage = axiosLikeError.response?.data?.message;
    const errorMessage = axiosLikeError.message;
    const status = axiosLikeError.response?.status;
    const code = axiosLikeError.code;
    const businessCode = error instanceof BusinessResultError ? error.resultCode : undefined;
    const businessMessage = backendMessage || errorMessage;

    if (businessCode === 'F429' || status === 429) {
        return isChinese
            ? '操作过于频繁，请稍后再试。'
            : 'Too many requests. Please try again later.';
    }

    if (businessCode === 'F401' || status === 401) {
        if (businessMessage === 'account disabled or not found') {
            return isChinese ? '账号不存在或已停用。' : 'The account does not exist or has been disabled.';
        }
        if (businessMessage === 'account locked') {
            return isChinese ? '账号已锁定，请联系管理员处理。' : 'The account is locked. Please contact an administrator.';
        }
        if (businessMessage === 'merchant mismatch') {
            return isChinese ? '商户号与账号不匹配。' : 'The merchant ID does not match this account.';
        }
        if (businessMessage === 'account or password is invalid') {
            return isChinese ? '账号或密码错误。' : 'The account or password is incorrect.';
        }
        if (businessMessage === 'verify code is required') {
            return isChinese ? '请输入图形验证码。' : 'Please enter the captcha code.';
        }
        if (businessMessage === 'verify code is invalid or expired') {
            return isChinese ? '图形验证码错误或已过期，请重新输入。' : 'The captcha code is incorrect or has expired.';
        }
        if (businessMessage === 'verify code retry limit exceeded') {
            return isChinese ? '图形验证码错误次数过多，请重新获取。' : 'Too many incorrect captcha attempts. Please refresh the captcha.';
        }
        if (businessMessage === 'mfa is not enabled') {
            return isChinese ? '当前账号未启用 MFA。' : 'MFA is not enabled for this account.';
        }
        if (businessMessage === 'Verification failed or expired.') {
            return isChinese
                ? '验证码错误或已过期，请重新获取后再试。'
                : 'The verification code is incorrect or has expired. Request a new code and try again.';
        }
        if (status === 401) {
            return isChinese ? '登录状态已失效，请重新登录。' : 'Your session has expired. Please sign in again.';
        }
    }

    if (status === 403) {
        return isChinese ? '当前账号暂无权限执行此操作。' : 'Your account does not have permission to perform this action.';
    }
    if (status === 404) {
        return isChinese ? '请求的服务或页面不存在。' : 'The requested service or page could not be found.';
    }
    if (status === 502 || status === 503 || status === 504) {
        return isChinese
            ? '服务暂时不可用，可能后端服务尚未启动，请稍后再试。'
            : 'The service is temporarily unavailable. The backend may not be running yet. Please try again later.';
    }
    if (code === 'ECONNABORTED') {
        return isChinese ? '请求超时，请稍后重试。' : 'The request timed out. Please try again.';
    }
    if (!status && code === 'ERR_NETWORK') {
        return isChinese
            ? '网络连接失败，或后端服务尚未启动，请检查服务状态后重试。'
            : 'The network request failed, or the backend service may not be running. Please check the service and try again.';
    }

    const localizedBusinessMessages: Record<string, [string, string]> = {
        'Verification failed or expired.': [
            '验证码错误或已过期，请重新获取后再试。',
            'The verification code is incorrect or has expired. Request a new code and try again.',
        ],
        'new password must differ from current password': [
            '新密码不能与当前密码相同。',
            'The new password must be different from the current password.',
        ],
        'new password was used recently': [
            '新密码不能与当前及最近 4 个密码相同。',
            'The new password cannot match the current or previous 4 passwords.',
        ],
        'mfa is required for email change': [
            '修改邮箱前必须先启用并验证当前账号的 MFA。',
            'MFA must be enabled and verified before changing the email address.',
        ],
        'mfa code is invalid': [
            'MFA 验证码错误、已使用或已过期。',
            'The MFA code is incorrect, already used, or expired.',
        ],
        'mfa enrollment approval is required': [
            '登录需要 MFA。请联系管理员核验身份后启用或重置验证器。',
            'MFA is required to sign in. Contact your administrator to verify your identity and enable or reset your authenticator.',
        ],
        'mfa is mandatory for login': [
            '登录必须使用 MFA。验证器遗失时请联系管理员重置。',
            'MFA is required to sign in. Contact your administrator to reset a lost authenticator.',
        ],
        'use mfa reset for previously configured authenticators': [
            '该账号已有验证器配置。请核验身份后使用重置 MFA。',
            'This account already has an authenticator configuration. Verify the account holder’s identity and use Reset MFA.',
        ],
        'mfa enrollment requires another administrator': [
            '请由其他管理员核验身份后启用 MFA。',
            'Ask another administrator to verify your identity and enable MFA.',
        ],
        'account must be enabled with a verified email before password reset': [
            '该账号必须处于启用状态且邮箱已验证，才能发送重置邮件。',
            'The account must be enabled with a verified email before a reset email can be sent.',
        ],
        'password reset email could not be prepared': [
            '重置邮件创建失败，请检查邮件模板和发件账户配置。',
            'The reset email could not be prepared. Check the email template and sender account.',
        ],
        'email verification message could not be prepared': [
            '验证邮件创建失败，请检查邮件模板和发件账户配置。',
            'The verification email could not be prepared. Check the email template and sender account.',
        ],
        'account is already activated': [
            '该账号已完成激活，无需重复操作。',
            'This account has already been activated.',
        ],
        'account email is already verified': [
            '当前邮箱已完成验证，无需重复操作。',
            'The current email address has already been verified.',
        ],
        'pending account must use activation email': [
            '待激活账号请使用账号激活邮件完成验证。',
            'Pending accounts must be verified through the account activation email.',
        ],
        'account email is missing': [
            '该账号尚未绑定邮箱，请先完善用户信息。',
            'This account does not have an email address. Add one before continuing.',
        ],
    };
    if (businessMessage && localizedBusinessMessages[businessMessage]) {
        return localizedBusinessMessages[businessMessage][isChinese ? 0 : 1];
    }
    if (backendMessage && !/^Request failed with status code \d+$/.test(backendMessage)) {
        return backendMessage;
    }
    if (errorMessage && !/^Request failed with status code \d+$/.test(errorMessage)) {
        return errorMessage;
    }
    return defaultMessage;
}

export function unwrapResult<T>(result: CommonResult<T>): T {
    if (result.code !== 'T200') {
        throw new BusinessResultError(result.code, result.message || 'Request failed');
    }
    return result.data;
}

export function hasPermission(session: AuthSession | null, permissionCode: string): boolean {
    return Boolean(session?.permissions.includes(permissionCode));
}

export const ENABLED_STATUS_OPTIONS = [
    { label: '启用', value: 1 },
    { label: '停用', value: 0 },
] as const;

export function formatDateTime(value?: string | null): string {
    if (!value) {
        return '-';
    }
    return value.replace('T', ' ').slice(0, 19);
}

export * from './paymentLink';
export * from './paymentLinkMessages';
export { default as PaymentLinkStatusDisplay } from './components/PaymentLinkStatusDisplay.vue';
export { default as PaymentLinkWorkspace } from './components/PaymentLinkWorkspace.vue';
export { default as CheckoutOrderSummary } from './components/CheckoutOrderSummary.vue';
export { default as CheckoutMerchantLogo } from './components/CheckoutMerchantLogo.vue';
export * from './paymentLinkPresentation';

export * from './transactionAction';
export * from './transactionListQuery';
export * from './transactionAnalyticsQuery';
export { default as ConsoleActionFields } from './components/ConsoleActionFields.vue';
export { default as VerificationCodeInput } from './components/VerificationCodeInput.vue';
export { default as MfaVerificationPrompt } from './components/MfaVerificationPrompt.vue';
export { default as TransactionActionSourceSummary } from './components/TransactionActionSourceSummary.vue';
export { formatTransactionCardDisplay, formatTransactionCardBin } from './transactionCardDisplay';
