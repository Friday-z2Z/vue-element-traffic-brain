<template>
    <div class="risk-floating">
        <strong class="risk-floating__title">预警空间分布</strong>
        <span class="risk-floating__label">按企业注册地</span>
        <i class="risk-floating__divider" />
        <span class="risk-floating__label">当前范围</span>
        <strong class="risk-floating__area">{{ district || '全市' }}</strong>
        <i class="risk-floating__divider" />
        <span class="risk-floating__label">预警</span>
        <strong class="risk-floating__count">{{ count }}</strong>
        <span class="risk-floating__unit">条</span>
    </div>
</template>

<script>
export default {
    name: 'RiskFloatingPanel',
    props: {
        // 当前范围（区县名），空表示全市
        district: {
            type: String,
            default: ''
        },
        // 预警条数（接口）
        count: {
            type: [String, Number],
            default: 0
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
