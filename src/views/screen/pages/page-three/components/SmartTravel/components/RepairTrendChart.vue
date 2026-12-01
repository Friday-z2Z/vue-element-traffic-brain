<template>
    <div ref="wrap" class="repair-trend-chart" :style="{ height }" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

export default {
    name: 'RepairTrendChart',
    mixins: [EChartMixin],
    props: {
        values: {
            type: Array,
            default: () => []
        },
        months: {
            type: Array,
            default: () => ['1月', '2月', '3月', '4月', '5月', '6月', '7月']
        },
        height: {
            type: String,
            default: '160px'
        }
    },
    watch: {
        values() {
            this.renderChart()
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.wrap, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption({
                grid: grid({ left: 0, right: 16, top: 16, bottom: 0, containLabel: true }),
                tooltip: tooltip(),
                xAxis: categoryAxis(this.months, {
                    boundaryGap: false,
                    axisLabel: { color: '#4a5b7d', fontSize: 11 }
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 100,
                    interval: 20,
                    axisLabel: { color: '#4a5b7d', fontSize: 11 }
                }),
                series: [{
                    type: 'line',
                    data: this.values,
                    smooth: false,
                    symbol: 'emptyCircle',
                    label: valueLabel({ color: '#117BF4' }),
                    itemStyle: { color: '#117BF4' },
                    lineStyle: { width: 2, color: '#117BF4' },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: 'rgba(17, 123, 244, 0.28)' },
                                { offset: 1, color: 'rgba(17, 123, 244, 0.02)' }
                            ]
                        }
                    }
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.repair-trend-chart {
    width: 100%;
    overflow: hidden;
}
</style>
