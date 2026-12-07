<template>
    <div class="risk-floating">
        <strong class="risk-floating__title">预警空间分布</strong>
        <span class="risk-floating__label">按企业注册地</span>
        <i class="risk-floating__divider" />
        <span class="risk-floating__label">当前范围</span>
        <strong class="risk-floating__area">全市</strong>
        <i class="risk-floating__divider" />
        <span class="risk-floating__label">预警</span>
        <strong class="risk-floating__count">139</strong>
        <span class="risk-floating__unit">条</span>
    </div>
</template>

<script>
export default {
    name: 'RiskFloatingPanel'
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
