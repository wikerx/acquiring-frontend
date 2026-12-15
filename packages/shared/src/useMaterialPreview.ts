import { onBeforeUnmount, onDeactivated, reactive, ref, watch } from 'vue';
import { cancelOperationMfa } from './operationMfa';

/** 明文只存在于当前一次预览，关闭、离开、超时或被后续请求取代时立即清空。 */
export function useMaterialPreview<T extends string>() {
    const visible = ref(false);
    const value = reactive({ name: '', content: '' });
    let materialType: T | undefined;
    let sequence = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function clear() {
        sequence++;
        clearTimeout(timer);
        materialType = undefined;
        value.name = '';
        value.content = '';
        visible.value = false;
    }

    async function reveal(type: T, name: string, fetch: () => Promise<{ content: string; expireSeconds: number }>) {
        clear();
        const active = sequence;
        const result = await fetch();
        if (sequence !== active) return;
        materialType = type;
        value.name = name;
        value.content = result.content;
        visible.value = true;
        const seconds = Math.min(60, Math.max(1, Number(result.expireSeconds) || 60));
        timer = setTimeout(clear, seconds * 1000);
    }

    watch(visible, (open) => { if (!open) clear(); }, { flush: 'sync' });
    function leave() {
        clear();
        cancelOperationMfa();
    }
    onBeforeUnmount(leave);
    onDeactivated(leave);
    /** 复制必须重新鉴权。只带出类型，预览正文不得直接写入剪贴板。 */
    function takeType() {
        const type = materialType;
        clear();
        return type;
    }
    return { visible, value, clear, reveal, leave, takeType };
}
