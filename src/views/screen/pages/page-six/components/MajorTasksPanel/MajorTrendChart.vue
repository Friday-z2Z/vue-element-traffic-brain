<template>
    <div ref="chart" class="major-trend-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

// 柱身与「客运车船在线 - 运力规模总览」一致：横向渐变 + 右侧压暗，做出轻微立体感
const cappedGradient = (main, dark) => ({
    type: 'linear',
    x: 0,
    y: 0,
    x2: 1,
    y2: 0,
    colorStops: [
        { offset: 0, color: main },
        { offset: 0.78, color: main },
        { offset: 0.78, color: dark },
        { offset: 1, color: dark }
    ]
})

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
            const { weeks, totals, inProgress, completed } = this.config
            this.chart.setOption({
                animationDuration: 700,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' }
                }),
                legend: {
                    top: 0,
                    left: 'center',
                    itemWidth: 10,
                    itemHeight: 10,
                    itemGap: 16,
                    textStyle: { color: '#424f6a', fontSize: 12 },
                    data: ['总数', '进行中', '已办结']
                },
                grid: grid({ left: 4, right: 8, top: 34, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(weeks, {
                    axisLabel: axisLabel({ fontSize: 12, color: '#5b7295' })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 100,
                    interval: 20,
                    axisLabel: axisLabel({ fontSize: 12, color: '#5b7295' })
                }),
                series: [
                    {
                        // 灰色总数列：高度等于两段之和，被上面两段完全覆盖，仅用于图例与 tooltip
                        name: '总数',
                        type: 'bar',
                        stack: 'total',
                        data: totals,
                        barWidth: 18,
                        // 总数标签显示在柱顶
                        label: valueLabel({ color: '#3a4a6b', distance: 6 }),
                        itemStyle: { color: '#c9d9ee', borderRadius: [3, 3, 0, 0] },
                        z: 1
                    },
                    {
                        name: '进行中',
                        type: 'bar',
                        stack: 'main',
                        // 负间距让该组柱子与「总数」列重叠，而不是并排
                        barGap: '-100%',
                        data: inProgress,
                        barWidth: 18,
                        itemStyle: { color: cappedGradient('#2D87FF', '#1F6FE0') },
                        z: 2
                    },
                    {
                        name: '已办结',
                        type: 'bar',
                        stack: 'main',
                        data: completed,
                        barWidth: 18,
                        itemStyle: { color: cappedGradient('#FFC13F', '#E8A21A'), borderRadius: [3, 3, 0, 0] },
                        z: 3
                    }
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.major-trend-chart {
    flex: 1 1 auto;
    width: 100%;
    min-height: 0;
}
</style>
