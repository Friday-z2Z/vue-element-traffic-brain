<template>
    <div ref="wrap" class="region-bar-chart" :style="{ height }" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

export default {
    name: 'RegionBarChart',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Array,
            default: () => []
        },
        height: {
            type: String,
            default: '160px'
        },
        unit: {
            type: String,
            default: '家'
        },
        label: {
            type: String,
            default: '企业数'
        }
    },
    watch: {
        data() {
            this.renderChart()
        }
    },
    mounted() {
        // 图表创建排进分帧队列（utils/chartQueue），与页内其他图表同一节奏
        this.initChartScheduled(this.$refs.wrap, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const rows = this.data || []
            this.chart.setOption({
                grid: grid({ left: 0, right: 8, top: 24, bottom: 0, containLabel: true }),
                tooltip: tooltip({
                    trigger: 'axis',
                    appendToBody: true,
                    confine: true,
                    extraCssText: 'z-index:4000;padding:6px 10px;',
                    formatter: params => {
                        const point = (params && params[0]) || {}
                        const value = point.value == null || point.value === '' ? '-' : point.value
                        return `<b>${point.axisValue || '-'}</b><br/>${this.label}：${value} ${this.unit}`
                    }
                }),
                xAxis: categoryAxis(rows.map(item => item.name), {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0, rotate: 30 }
                }),
                yAxis: valueAxis({ axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [{
                    type: 'bar',
                    data: rows.map(item => item.value),
                    barWidth: 12,
                    itemStyle: {
                        borderRadius: [6, 6, 0, 0],
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: '#5AA6FF' },
                                { offset: 1, color: '#117BF4' }
                            ]
                        }
                    },
                    label: valueLabel({ fontSize: 10, color: '#1b3a63' })
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.region-bar-chart {
    width: 100%;
    overflow: hidden;
}
</style>
