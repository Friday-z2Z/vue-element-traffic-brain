<template>
    <div class="analysis-floating">
        <strong class="analysis-floating__title">区县预警热力</strong>
        <span class="analysis-floating__label">按企业注册地</span>
        <i class="analysis-floating__divider" />
        <span class="analysis-floating__label">当前范围</span>
        <strong class="analysis-floating__area">慈溪区</strong>
        <i class="analysis-floating__divider" />
        <span class="analysis-floating__label">预警</span>
        <strong class="analysis-floating__warning">20</strong>
        <span class="analysis-floating__unit">条</span>
        <i class="analysis-floating__divider" />
        <span class="analysis-floating__label">涉及企业</span>
        <strong class="analysis-floating__enterprise">20</strong>
        <span class="analysis-floating__unit">家</span>
    </div>
</template>

<script>
export default {
    name: 'AnalysisFloatingPanel'
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
