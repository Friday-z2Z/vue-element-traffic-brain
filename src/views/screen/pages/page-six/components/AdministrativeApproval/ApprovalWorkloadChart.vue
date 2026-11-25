<template>
    <div ref="chart" class="approval-workload-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { darken, svgImage } from '@/views/screen/utils/pseudo3D'

const cubeImage = (color) => {
    const dark = darken(color, 0.1)
    return svgImage([
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="100" viewBox="0 0 14 100" preserveAspectRatio="none">',
        '<defs>',
        '<linearGradient id="side" x1="0" y1="0" x2="0" y2="1">',
        `<stop offset="0%" stop-color="${color}" stop-opacity="1"/>`,
        `<stop offset="100%" stop-color="${color}" stop-opacity="0.6"/>`,
        '</linearGradient>',
        '</defs>',
        `<path d="M0,0 L7,0 L7,100 L0,100 Z" fill="${dark}"/>`,
        '<path d="M7,0 L14,0 L14,100 L7,100 Z" fill="url(#side)"/>',
        '</svg>'
    ].join(''))
}

export default {
    name: 'ApprovalWorkloadChart',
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
            const {
                names,
                values,
                color = '#22C7A5',
                max = 4000,
                interval = 1000,
                unit = '件'
            } = this.config
            this.chart.setOption({
                animationDuration: 800,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const item = params.find(p => p.seriesType === 'pictorialBar' && p.value !== undefined)
                        if (!item) return ''
                        return `${item.axisValue}<br />${item.marker}${item.value} ${unit}`
                    }
                }),
                grid: grid({ left: 4, right: 8, top: 16, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(names, {
                    axisLine: { lineStyle: { color: '#a9c6ee' }},
                    axisLabel: axisLabel({ fontSize: 10, interval: 0, rotate: 40 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max,
                    interval,
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine()
                }),
                series: [
                    {
                        name: '累计审批工作量',
                        type: 'pictorialBar',
                        data: values,
                        symbol: cubeImage(color),
                        symbolSize: [12, '100%'],
                        barWidth: 14,
                        label: valueLabel({ color }),
                        itemStyle: { color },
                        z: 2
                    },
                    {
                        name: '顶盖',
                        type: 'pictorialBar',
                        data: values,
                        symbol: 'diamond',
                        symbolSize: [12, 9],
                        symbolPosition: 'end',
                        symbolOffset: [0, '-50%'],
                        barWidth: 14,
                        barGap: '-100%',
                        itemStyle: { color },
                        tooltip: { show: false },
                        z: 3
                    }
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.approval-workload-chart {
    width: 100%;
    height: 100%;
}
</style>
