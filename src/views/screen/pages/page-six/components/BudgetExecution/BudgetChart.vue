<template>
    <div ref="wrap" class="budget-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { capSeries, cylinderImage, highlightImage } from '@/views/screen/utils/pseudo3D'

const BLUE_STOPS = [
    ['0%', '#0F68D6'],
    ['20%', '#2793FF'],
    ['50%', '#6DBBFF'],
    ['80%', '#2793FF'],
    ['100%', '#0F68D6']
]

const ORANGE_STOPS = [
    ['0%', '#D87820'],
    ['20%', '#F4A24A'],
    ['50%', '#FFD08A'],
    ['80%', '#F4A24A'],
    ['100%', '#D87820']
]

export default {
    name: 'BudgetChart',
    mixins: [EChartMixin],
    props: {
        config: {
            type: Object,
            required: true
        }
    },
    mounted() {
        this.initChart(this.$refs.wrap)
        this.renderChart()
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const { names, values, warningStart } = this.config
            const blueData = values.map((value, index) => index < warningStart ? value : '-')
            const orangeData = values.map((value, index) => index >= warningStart ? value : '-')

            this.chart.setOption({
                animationDuration: 800,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const item = params.find(p => p.value !== '-' && p.value !== undefined)
                        if (!item) return ''
                        return `${item.axisValue}<br />${item.marker}${item.value} 万元`
                    }
                }),
                grid: grid({ left: 10, right: 0, top: 20, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(names, {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({
                        fontSize: 9,
                        interval: 0,
                        rotate: 45,
                        width: 64,
                        overflow: 'truncate'
                    })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 600,
                    interval: 100,
                    axisLabel: axisLabel({ fontSize: 10, margin: 8, align: 'right' }),
                    splitLine: splitLine()
                }),
                series: [
                    {
                        name: '预算执行率',
                        type: 'pictorialBar',
                        data: blueData,
                        symbol: cylinderImage(BLUE_STOPS),
                        symbolSize: [14, '100%'],
                        barWidth: 16,
                        label: valueLabel({
                            color: '#0F68D6',
                            formatter: params => (params.value === '-' || params.value === undefined ? '' : params.value)
                        }),
                        z: 2
                    },
                    capSeries('蓝顶盖', blueData, 'end', '#6DBBFF', 3),
                    capSeries('蓝底盖', blueData, 'start', '#0F68D6', 2),
                    {
                        name: '预警项目',
                        type: 'pictorialBar',
                        data: orangeData,
                        symbol: cylinderImage(ORANGE_STOPS),
                        symbolSize: [14, '100%'],
                        barWidth: 16,
                        label: valueLabel({
                            color: '#D87820',
                            formatter: params => (params.value === '-' || params.value === undefined ? '' : params.value)
                        }),
                        z: 2
                    },
                    capSeries('橙顶盖', orangeData, 'end', '#FFD08A', 3),
                    capSeries('橙底盖', orangeData, 'start', '#D87820', 2),
                    {
                        name: '高光',
                        type: 'pictorialBar',
                        data: values,
                        symbol: highlightImage(),
                        symbolSize: [14, '100%'],
                        barWidth: 16,
                        barGap: '-100%',
                        tooltip: { show: false },
                        z: 4
                    }
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.budget-chart {
    width: 100%;
    height: 100%;
}
</style>
