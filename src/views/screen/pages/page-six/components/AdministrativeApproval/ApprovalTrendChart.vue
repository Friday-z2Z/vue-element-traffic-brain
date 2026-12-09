<template>
    <div ref="chart" class="approval-trend-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

const toRgba = (hex, alpha) => {
    const value = String(hex).replace('#', '')
    const full = value.length === 3 ? value.split('').map(char => char + char).join('') : value
    const r = parseInt(full.slice(0, 2), 16)
    const g = parseInt(full.slice(2, 4), 16)
    const b = parseInt(full.slice(4, 6), 16)
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export default {
    name: 'ApprovalTrendChart',
    mixins: [EChartMixin],
    props: {
        config: {
            type: Object,
            required: true
        }
    },
    watch: { config: { deep: true, handler() { this.renderChart() } }},
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const { years, series, areaGradient = true } = this.config
            this.chart.setOption({
                animationDuration: 800,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => {
                        const rows = params.map(item => `${item.marker}${item.seriesName}：${item.value.toLocaleString()}`)
                        return `${params[0].axisValue}<br />${rows.join('<br />')}`
                    }
                }),
                legend: {
                    top: 0,
                    left: 'center',
                    itemWidth: 16,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { color: '#424f6a', fontSize: 12 }
                },
                grid: grid({ left: 4, right: 12, top: 28, bottom: 4, containLabel: true }),
                xAxis: categoryAxis(years, {
                    boundaryGap: false,
                    axisLabel: axisLabel({ fontSize: 12 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    axisLabel: axisLabel({
                        fontSize: 12,
                        formatter: value => value.toLocaleString()
                    }),
                    splitLine: splitLine()
                }),
                series: series.map(item => {
                    const lineSeries = {
                        name: item.name,
                        type: 'line',
                        data: item.data,
                        smooth: false,
                        symbol: 'emptyCircle',
                        symbolSize: 8,
                        showSymbol: true,
                        label: valueLabel({
                            color: item.color,
                            formatter: params => params.value.toLocaleString()
                        }),
                        lineStyle: { color: item.color, width: 2 },
                        itemStyle: { color: item.color },
                        emphasis: { scale: false }
                    }

                    if (areaGradient) {
                        lineSeries.areaStyle = {
                            color: {
                                type: 'linear',
                                x: 0,
                                y: 0,
                                x2: 0,
                                y2: 1,
                                colorStops: [
                                    { offset: 0, color: toRgba(item.color, 0.2) },
                                    { offset: 1, color: toRgba(item.color, 0.02) }
                                ]
                            }
                        }
                    }

                    return lineSeries
                })
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.approval-trend-chart {
    width: 100%;
    height: 100%;
}
</style>
