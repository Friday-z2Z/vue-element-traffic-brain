<template>
    <div ref="chart" class="major-trend-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

export default {
    name: 'MajorTrendChart',
    mixins: [EChartMixin],
    props: {
        config: {
            type: Object,
            required: true
        }
    },
    mounted() {
        this.initChart(this.$refs.chart)
        this.renderChart()
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const { weeks, series } = this.config
            this.chart.setOption({
                animation: true,
                animationDuration: 800,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => {
                        const rows = params.map(item => `${item.marker}${item.seriesName}：${item.value}`)
                        return `${params[0].axisValue}<br />${rows.join('<br />')}`
                    }
                }),
                legend: {
                    top: 0,
                    right: 0,
                    icon: 'rect',
                    itemWidth: 10,
                    itemHeight: 10,
                    itemGap: 18,
                    textStyle: { color: '#2d4066', fontSize: 13 }
                },
                grid: grid({ left: 4, right: 8, top: 30, bottom: 4, containLabel: true }),
                xAxis: categoryAxis(weeks, {
                    boundaryGap: false,
                    axisLabel: axisLabel({ fontSize: 12, color: '#2d4066' })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 100,
                    interval: 20,
                    axisLine: { show: false },
                    axisLabel: axisLabel({ fontSize: 12, color: '#5b7295' }),
                    splitLine: splitLine()
                }),
                series: series.map(item => ({
                    name: item.name,
                    type: 'line',
                    data: item.data,
                    smooth: false,
                    symbol: 'none',
                    lineStyle: { color: item.color, width: 2 },
                    itemStyle: { color: item.color }
                }))
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.major-trend-chart {
    width: 100%;
    height: 100%;
}
</style>
