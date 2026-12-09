<template>
    <div class="analysis-floating">
        <div class="analysis-floating__pill analysis-floating__pill--title">
            <b>区县预警热力</b>
            <span>按企业注册地</span>
        </div>
        <div class="analysis-floating__pill">
            <span>当前范围</span>
            <b>{{ district || '全市' }}</b>
        </div>
        <div class="analysis-floating__pill">
            <span>预警</span>
            <b class="is-warning">{{ warnings }}</b>
            <span>条</span>
        </div>
        <div class="analysis-floating__pill">
            <span>涉及企业</span>
            <b class="is-enterprise">{{ enterprises }}</b>
            <span>家</span>
        </div>
        <div
            v-if="district"
            class="analysis-floating__pill analysis-floating__pill--clear"
            @click="$emit('clear')"
        >全市 ×</div>
    </div>
</template>

<script>
export default {
    name: 'AnalysisFloatingPanel',
    props: {
        // 当前选中的区县（已去后缀），空串表示全市
        district: {
            type: String,
            default: ''
        },
        warnings: {
            type: Number,
            default: 0
        },
        enterprises: {
            type: Number,
            default: 0
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
