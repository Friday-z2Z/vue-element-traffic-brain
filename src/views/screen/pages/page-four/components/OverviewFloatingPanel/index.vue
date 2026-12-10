<template>
    <div class="overview-floating">
        <span class="overview-floating__scope">当前范围</span>
        <strong class="overview-floating__area">全市</strong>
        <span
            v-for="item in items"
            :key="item.label"
            class="overview-floating__group"
        >
            <span class="overview-floating__label">{{ item.label }}</span>
            <strong :class="['overview-floating__value', item.tone && `is-${item.tone}`]">{{ item.value }}</strong>
            <span class="overview-floating__unit">{{ item.unit }}</span>
        </span>
    </div>
</template>

<script>
export default {
    name: 'OverviewFloatingPanel',
    props: {
        // 接口数据：[{ label, value, unit, tone }]，空数组表示无数据
        items: {
            type: Array,
            default: () => []
        },
        // 当前范围：全市 / 选中区县（模板当前展示固定文案，字段留作扩展）
        scope: {
            type: String,
            default: '全市'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
