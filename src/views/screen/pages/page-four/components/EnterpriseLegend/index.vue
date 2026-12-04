<template>
    <div class="enterprise-legend-wrap" :style="legendStyle">
        <div class="enterprise-legend">
            <div class="enterprise-legend__title">图例</div>
            <div v-for="item in items" :key="item.key" class="enterprise-legend__item">
                <i class="enterprise-legend__dot" :style="{ background: item.color }" />
                <span class="enterprise-legend__label">{{ item.label }}<template v-if="item.value"> {{ item.value }}</template></span>
            </div>
        </div>

        <div class="enterprise-legend-range">
            <div class="enterprise-legend__scale">
                <span class="enterprise-legend__scale-label">区县企业数</span>
                <span class="enterprise-legend__scale-min">0</span>
                <span class="enterprise-legend__scale-bar" />
                <span class="enterprise-legend__scale-max">{{ maxDistrictValue }} 家</span>
                <span class="enterprise-legend__hint">点击区县可联动筛选 · 点击点位查看企业</span>
            </div>
        </div>
    </div>
</template>

<script>
import { getDistrictRows } from '../DistrictDistributionPanel/data'

const ITEMS = [
    { key: 'red', label: '红码', color: '#f26d6d' },
    { key: 'yellow', label: '黄码', color: '#ffb347' },
    { key: 'blue', label: '蓝码', color: '#2f7cf5' },
    { key: 'green', label: '绿码', color: '#22c7a5' }
]

export default {
    name: 'EnterpriseLegend',
    props: {
        industry: {
            type: String,
            default: 'road'
        },
        items: {
            type: Array,
            default: () => ITEMS
        },
        maxValue: {
            type: [String, Number],
            default: ''
        }
    },
    data() {
        return {
            sideWidth: 500,
            leftPanelCollapsed: false,
            isMapFullscreen: false
        }
    },
    computed: {
        maxDistrictValue() {
            if (this.maxValue !== '' && this.maxValue !== null) {
                return Number(this.maxValue).toLocaleString('en-US')
            }
            const rows = getDistrictRows(this.industry)
            return Math.max(...rows.map(item => item.value)).toLocaleString('en-US')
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
