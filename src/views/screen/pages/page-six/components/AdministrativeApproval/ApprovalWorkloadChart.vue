<template>
    <div ref="chart" class="approval-workload-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

export default {
    name: 'ApprovalWorkloadChart',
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
            const {
                names,
                values,
                color = '#22C7A5',
                max,
                interval,
                unit = '件'
            } = this.config
            this.chart.setOption({
                animationDuration: 800,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const item = params.find(p => p.value && p.value[4] === 1)
                        if (!item) return ''
                        return `${item.axisValue}<br />${item.marker}${item.value[2]} ${unit}`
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
                    bar3DSeries({
                        name: '处罚量分布情况',
                        data: values,
                        color,
                        barWidth: 20,
                        label: { color }
                    })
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
