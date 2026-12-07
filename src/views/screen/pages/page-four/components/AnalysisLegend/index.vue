<template>
    <div class="analysis-legend-wrap" :style="legendStyle">
        <div class="analysis-legend">
            <div class="analysis-legend__title">区县预警数</div>
            <div
                v-for="(item, index) in rows"
                :key="item.name"
                :class="['analysis-legend__item', { 'is-current': index === 0 }]"
            >
                <span class="analysis-legend__name">{{ item.name }}</span>
                <span class="analysis-legend__track">
                    <i class="analysis-legend__fill" :style="{ width: barWidth(item.value) }" />
                </span>
                <strong class="analysis-legend__value">{{ item.value }} 条</strong>
            </div>
        </div>

        <div class="analysis-legend-range">
            <div class="analysis-legend__scale">
                <span>预警数</span>
                <span>9</span>
                <span class="analysis-legend__scale-bar" />
                <span>20 条</span>
                <span class="analysis-legend__hint">点击区县或排行可联动筛选 · 颜色越深预警越集中</span>
            </div>
        </div>
    </div>
</template>

<script>
import { warningLegendRows } from './data'

const maxValue = Math.max(...warningLegendRows.map(item => item.value))

export default {
    name: 'AnalysisLegend',
    data() {
        return {
            rows: warningLegendRows,
            sideWidth: 500,
            leftPanelCollapsed: false,
            isMapFullscreen: false
        }
    },
    computed: {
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
        },
        barWidth(value) {
            return `${Math.max(8, Math.round((value / maxValue) * 100))}%`
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
