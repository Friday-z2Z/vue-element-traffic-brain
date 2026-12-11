<template>
    <div ref="chart" class="general-bar-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

export default {
    name: 'GeneralBarChart',
    mixins: [EChartMixin],
    props: {
        labels: { type: Array, default: () => [] },
        values: { type: Array, default: () => [] },
        min: { type: Number, default: 0 },
        max: { type: Number, default: 0 },
        interval: { type: Number, default: 10 },
        color: { type: String, default: '#2D87FF' }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (!this.chart) return
            this.chart.setOption({
                animationDuration: 600,
                grid: grid({ left: 8, right: 8, top: 12, bottom: 0, containLabel: true }),
                tooltip: tooltip({
                    trigger: 'axis',
                    axisPointer: { type: 'shadow' }
                }),
                xAxis: categoryAxis(this.labels, {
                    axisLabel: axisLabel({ interval: 0, fontSize: 11 })
                }),
                yAxis: valueAxis({
                    min: this.min,
                    max: this.max,
                    interval: this.interval,
                    axisLine: { onZero: true },
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    type: 'bar',
                    name: '数量',
                    data: this.values,
                    barWidth: 16,
                    itemStyle: {
                        color: this.color,
                        borderRadius: [2, 2, 0, 0]
                    }
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.general-bar-chart {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
}
</style>
