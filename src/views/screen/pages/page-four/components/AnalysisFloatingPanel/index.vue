<template>
    <div class="analysis-floating">
        <strong class="analysis-floating__title">区县预警热力</strong>
        <span class="analysis-floating__label">按企业注册地</span>
        <i class="analysis-floating__divider" />
        <span class="analysis-floating__label">当前范围</span>
        <strong class="analysis-floating__area">{{ district || '全市' }}</strong>
        <i class="analysis-floating__divider" />
        <span class="analysis-floating__label">预警</span>
        <strong class="analysis-floating__warning">{{ warnings }}</strong>
        <span class="analysis-floating__unit">条</span>
        <i class="analysis-floating__divider" />
        <span class="analysis-floating__label">涉及企业</span>
        <strong class="analysis-floating__enterprise">{{ enterprises }}</strong>
        <span class="analysis-floating__unit">家</span>
    </div>
</template>

<script>
export default {
    name: 'AnalysisFloatingPanel',
    props: {
        // 当前范围（区县名），空表示全市
        district: {
            type: String,
            default: ''
        },
        // 预警条数（接口）
        warnings: {
            type: [String, Number],
            default: 0
        },
        // 涉及企业家数（接口）
        enterprises: {
            type: [String, Number],
            default: 0
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
