<template>
    <div class="risk-legend-wrap" :style="legendStyle">
        <div class="risk-legend">
            <div class="risk-legend__title">图例</div>
            <div v-for="item in items" :key="item.label" class="risk-legend__item">
                <i class="risk-legend__dot" :style="{ background: item.color }" />
                <span>{{ item.label }}</span>
            </div>
        </div>

        <div class="risk-legend-range">
            <div class="risk-legend__scale">
                <span>预警数</span>
                <span>0</span>
                <span class="risk-legend__scale-bar" />
                <span>{{ maxValueText }}</span>
                <span class="risk-legend__hint">点击区县可联动筛选 · 热点集中在北仑、鄞州、镇海</span>
            </div>
        </div>
    </div>
</template>

<script>
const ITEMS = [
    { label: '紧急', color: '#ef5265' },
    { label: '高', color: '#f5a623' }
]

export default {
    name: 'RiskLegend',
    props: {
        // 区县预警数色阶上限，由接口数据算出；无数据时显示「—」，不回落演示数据
        maxValue: {
            type: [String, Number],
            default: ''
        }
    },
    data() {
        return {
            items: ITEMS,
            sideWidth: 500,
            leftPanelCollapsed: false,
            isMapFullscreen: false
        }
    },
    computed: {
        maxValueText() {
            if (this.maxValue === '' || this.maxValue === null || this.maxValue === undefined) return '-'
            return `${Number(this.maxValue)} 条`
        },
        legendStyle() {
            const left = this.isMapFullscreen
                ? 16
                : (this.leftPanelCollapsed ? 56 : (Number(this.sideWidth) || 500) + 56)
            return { left: `${left}px` }
        }
    },
    created() {
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    methods: {
        onPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.sideWidth = Number.isFinite(width) ? width : 500
            this.leftPanelCollapsed = Boolean(payload.leftCollapsed)
        },
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
