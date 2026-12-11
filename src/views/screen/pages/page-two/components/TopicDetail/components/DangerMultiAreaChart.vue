<template>
    <div ref="chart" class="danger-multi-area-chart" />
</template>

<script>
// 多系列面积折线图（托运方 TOP3 / 企业运输趋势等）：圆点折线 + 浅面积，
// 多系列时左上角自动出图例
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const hexToRgba = (hex, alpha) => {
    const n = String(hex).replace('#', '')
    const rgb = [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16))
    return `rgba(${rgb.join(', ')}, ${alpha})`
}

export default {
    name: 'DangerMultiAreaChart',
    mixins: [EChartMixin],
    props: {
        labels: {
            type: Array,
            default: () => []
        },
        // [{ name, color, values }]
        series: {
            type: Array,
            default: () => []
        },
        min: {
            type: Number,
            default: null
        },
        max: {
            type: Number,
            default: null
        },
        interval: {
            type: Number,
            default: null
        }
    },
    watch: {
        labels: 'render',
        series: {
            deep: true,
            handler: 'render'
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (!this.chart) return
            this.chart.setOption(this.getOption(), true)
        },
        getOption() {
            const values = this.series.reduce((list, item) => list.concat(item.values || []), [])
            const hasData = values.length > 0
            const step = this.interval ||
                (hasData ? Math.max(Math.ceil(Math.max(...values, 0) / 4), 1) : 1)
            const axisMax = this.max != null ? this.max : step * 4
            const axisMin = this.min != null ? this.min : 0
            const hasLegend = this.series.length > 1
            return {
                animationDuration: 600,
                legend: {
                    show: hasLegend,
                    top: 0,
                    left: 0,
                    icon: 'circle',
                    itemWidth: 8,
                    itemHeight: 8,
                    itemGap: 14,
                    textStyle: { color: '#4a5b7d', fontSize: 11 }
                },
                grid: grid({ left: 2, right: 18, top: hasLegend ? 30 : 16, bottom: 2, containLabel: true }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(this.labels, {
                    boundaryGap: false,
                    axisLabel: axisLabel({ fontSize: 10, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: axisMin,
                    max: axisMax,
                    interval: step,
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: this.series.map(item => ({
                    name: item.name,
                    type: 'line',
                    smooth: true,
                    symbol: 'circle',
                    symbolSize: 7,
                    data: item.values || [],
                    lineStyle: { color: item.color, width: 2 },
                    itemStyle: { color: item.color, borderColor: '#fff', borderWidth: 1 },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: hexToRgba(item.color, 0.2) },
                                { offset: 1, color: hexToRgba(item.color, 0.02) }
                            ]
                        }
                    },
                    z: 3
                }))
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.danger-multi-area-chart {
    width: 100%;
    height: 100%;
}
</style>
