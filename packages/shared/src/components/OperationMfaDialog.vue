<template>
    <el-dialog
        :model-value="Boolean(operationPrompt)"
        :title="t('title')"
        width="min(440px, 94vw)"
        append-to-body
        destroy-on-close
        :close-on-click-modal="false"
        @update:model-value="close"
        @opened="input?.focus()"
    >
        <template v-if="operationPrompt">
            <section class="operation-summary" aria-labelledby="operation-title">
                <h3 id="operation-title">{{ operationPrompt.label }}</h3>
                <dl>
                    <template v-if="operationPrompt.merchantId">
                        <dt>{{ t('merchantId') }}</dt>
                        <dd>{{ operationPrompt.merchantId }}</dd>
                    </template>
                    <template v-if="operationPrompt.merchantName">
                        <dt>{{ t('merchantName') }}</dt>
                        <dd>{{ operationPrompt.merchantName }}</dd>
                    </template>
                    <template v-if="operationPrompt.accountId">
                        <dt>{{ t('accountId') }}</dt>
                        <dd>{{ operationPrompt.accountId }}</dd>
                    </template>
                </dl>
                <p v-if="operationPrompt.help">{{ operationPrompt.help }}</p>
            </section>
            <el-alert v-if="operationPrompt.invalid" type="error" :closable="false" :title="t('invalid')" role="alert" />
            <el-form label-position="top" @submit.prevent="confirm">
                <el-form-item :label="t('code')">
                    <VerificationCodeInput
                        ref="input"
                        v-model="code"
                        mode="numeric"
                        :label="t('code')"
                        described-by="operation-mfa-hint"
                        @keydown.enter.prevent="confirm"
                    />
                </el-form-item>
            </el-form>
            <p id="operation-mfa-hint" class="operation-hint">{{ t('hint') }}</p>
        </template>
        <template #footer>
            <div class="dialog-footer">
                <el-button type="primary" :disabled="code.length !== 6" @click="confirm">{{ t('confirm') }}</el-button>
                <el-button @click="close">{{ t('cancel') }}</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { operationPrompt, cancelOperationMfa } from '../operationMfa';
import VerificationCodeInput from './VerificationCodeInput.vue';

const { t } = useI18n({
    useScope: 'local',
    messages: {
        'zh-CN': {
            title: '验证本次操作', code: '操作者 MFA 验证码',
            merchantId: '商户号', merchantName: '商户名称', accountId: '目标账号 ID',
            hint: '请输入您本人验证器中的 6 位动态码。若已用于登录或其他操作，请等待下一组。',
            invalid: '验证码错误或已使用，请输入新的动态码。', confirm: '验证并继续', cancel: '取消',
        },
        'en-US': {
            title: 'Confirm this operation', code: 'Your MFA code',
            merchantId: 'Merchant ID', merchantName: 'Merchant name', accountId: 'Target account ID',
            hint: 'Enter the 6-digit code from your own authenticator. If you already used it to sign in or confirm another action, wait for a new code.',
            invalid: 'Invalid or previously used code. Enter a new code.', confirm: 'Verify and continue', cancel: 'Cancel',
        },
    },
});
const route = useRoute();
const input = ref<InstanceType<typeof VerificationCodeInput>>();
const code = ref('');
watch(operationPrompt, () => { code.value = ''; }, { flush: 'sync' });
watch(() => route.fullPath, cancelOperationMfa);
onBeforeUnmount(cancelOperationMfa);

function close() {
    operationPrompt.value?.done();
}

function confirm() {
    if (/^[0-9]{6}$/.test(code.value)) operationPrompt.value?.done(code.value);
}
</script>

<style scoped>
.operation-summary {
    margin-bottom: 16px;
    line-height: 1.55;
    overflow-wrap: anywhere;
}

.operation-summary h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: var(--el-text-color-primary);
}

.operation-summary dl {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: 4px 14px;
    margin: 10px 0;
}

.operation-summary dt,
.operation-hint {
    color: var(--el-text-color-regular);
}

.operation-summary dd {
    margin: 0;
    font-weight: 500;
    color: var(--el-text-color-primary);
}

.operation-summary p {
    margin: 0;
    padding: 10px 12px;
    border-radius: var(--el-border-radius-base);
    background: var(--el-fill-color-light);
    color: var(--el-text-color-regular);
}

.el-form { margin-top: 16px; }
.operation-hint { margin: 0; font-size: 13px; line-height: 1.55; }
</style>
