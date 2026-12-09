<template>
    <div ref="chart" class="submit-trend-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

export default {
    name: 'SubmitTrendChart',
    mixins: [EChartMixin],
    props: {
        config: {
            type: Object,
            required: true
        }
    },
    watch: { config: { handler() { this.renderChart() }, deep: true }},
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const { months, values } = this.config
            this.chart.setOption({
                animationDuration: 800,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => {
                        const item = params[0]
                        return `${item.axisValue}<br />${item.marker}报送量：${item.value}`
                    }
                }),
                grid: grid({ left: 4, right: 8, top: 12, bottom: 4, containLabel: true }),
                xAxis: categoryAxis(months, {
                    boundaryGap: false,
                    axisLabel: axisLabel({ fontSize: 12 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    axisLabel: axisLabel({ fontSize: 12 }),
                    splitLine: splitLine()
                }),
                series: [
                    {
                        name: '报送量',
                        type: 'line',
                        data: values,
                        smooth: true,
                        // 折线图的数值标签画在拐点元素上，showSymbol: false 会导致标签不渲染
                        showSymbol: true,
                        symbol: 'circle',
                        symbolSize: 4,
                        label: valueLabel({ color: '#357DFF' }),
                        lineStyle: { color: '#357DFF', width: 2 },
                        itemStyle: { color: '#357DFF' },
                        areaStyle: {
                            color: {
                                type: 'linear',
                                x: 0,
                                y: 0,
                                x2: 0,
                                y2: 1,
                                colorStops: [
                                    { offset: 0, color: 'rgba(53, 125, 255, 0.36)' },
                                    { offset: 1, color: 'rgba(53, 125, 255, 0.02)' }
                                ]
                            }
                        }
                    }
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.submit-trend-chart {
    width: 100%;
    height: 100%;
}
</style>
