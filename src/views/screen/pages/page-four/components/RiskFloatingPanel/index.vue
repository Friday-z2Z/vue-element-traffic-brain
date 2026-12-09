<template>
    <div class="risk-floating">
        <div class="risk-floating__pill risk-floating__pill--title">
            <b>预警空间分布</b>
            <span>按企业注册地</span>
        </div>
        <div class="risk-floating__pill">
            <span>当前范围</span>
            <b>{{ district || '全市' }}</b>
        </div>
        <div class="risk-floating__pill">
            <span>预警</span>
            <b class="is-warning">{{ count }}</b>
            <span>条</span>
        </div>
        <div
            v-if="district"
            class="risk-floating__pill risk-floating__pill--clear"
            @click="$emit('clear')"
        >全市 ×</div>
    </div>
</template>

<script>
export default {
    name: 'RiskFloatingPanel',
    props: {
        // 当前选中的区县（已去后缀），空串表示全市
        district: {
            type: String,
            default: ''
        },
        count: {
            type: Number,
            default: 0
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
