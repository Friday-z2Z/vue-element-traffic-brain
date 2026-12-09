<template>
    <div ref="wrap" class="budget-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { CYLINDER_TONES, cylinderBarSeries, cylinderHighlight } from '@/views/screen/utils/cylinderBar'

export default {
    name: 'BudgetChart',
    mixins: [EChartMixin, CylinderBarMixin],
    props: {
        config: {
            type: Object,
            required: true
        }
    },
    watch: { config: { deep: true, handler() { this.renderChart() } }},
    mounted() {
        this.initBarChart(this.$refs.wrap, () => this.getOption())
    },
    methods: {
        // 超预警的项目单独一套橙色柱体，其余走标准蓝
        getOption() {
            const { names, values, warnings = [] } = this.config
            const blueData = values.map((value, index) => (!warnings[index] && value != null ? value : '-'))
            const orangeData = values.map((value, index) => (warnings[index] && value != null ? value : '-'))
            const labelOf = color => valueLabel({
                color,
                formatter: params => (params.value === '-' || params.value === undefined ? '' : params.value)
            })

            return {
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const item = params.find(p => p.value !== '-' && p.value !== undefined)
                        if (!item) return ''
                        return `${item.axisValue}<br />${item.marker}${item.value}%`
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
                    axisLabel: axisLabel({ fontSize: 10, margin: 8, align: 'right' }),
                    splitLine: splitLine()
                }),
                series: [
                    ...cylinderBarSeries({
                        name: '预算执行率',
                        data: blueData,
                        tone: CYLINDER_TONES.blue,
                        label: labelOf('#0F68D6')
                    }),
                    ...cylinderBarSeries({
                        name: '预警项目',
                        data: orangeData,
                        tone: CYLINDER_TONES.orange,
                        label: labelOf('#D87820')
                    }),
                    cylinderHighlight({ data: values, z: 4 })
                ]
            }
        },
        renderChart() {
            if (!this.chart) return
            this.renderBarChart(this.getOption())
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
