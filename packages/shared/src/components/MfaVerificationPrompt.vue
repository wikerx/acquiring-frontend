<template>
    <div class="mfa-verification-prompt">
        <div class="mfa-verification-prompt__copy">
            <h3>{{ title }}</h3>
            <p>{{ description }}</p>
        </div>
        <img class="mfa-verification-prompt__art" :src="shield" alt="" width="300" height="300" />
    </div>
</template>

<script setup lang="ts">
import shield from '../assets/brand/vexra/mfa-shield.png';

defineProps<{ title: string; description: string }>();
</script>

<style scoped>
.mfa-verification-prompt {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 28%);
    align-items: center;
    gap: 12px;
    padding: 16px clamp(12px, 4%, 20px);
    border: 1px solid #d4e4fb;
    border-radius: 12px;
    background: linear-gradient(112deg, #fbfdff 15%, #eef5ff 62%, #e2edff);
}

.mfa-verification-prompt__copy h3 {
    margin: 0;
    color: #0f2350;
    font-size: clamp(17px, 4vw, 21px);
    font-weight: 800;
    line-height: 1.3;
    overflow-wrap: anywhere;
}

.mfa-verification-prompt__copy p {
    margin: 7px 0 0;
    color: #425579;
    font-size: 13px;
    line-height: 1.6;
    overflow-wrap: anywhere;
}

.mfa-verification-prompt__art {
    justify-self: center;
    display: block;
    width: 100%;
    max-width: 116px;
    height: auto;
}
</style>
