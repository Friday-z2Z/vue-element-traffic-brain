<template>
    <div ref="chart" class="other-investment-bar" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

export default {
    name: 'OtherInvestmentBar',
    mixins: [EChartMixin],
    props: {
        categories: { type: Array, default: () => [] },
        groups: { type: Array, default: () => [] },
        percent: { type: Boolean, default: false },
        unit: { type: String, default: '' }
    },
    watch: {
        categories() {
            this.renderChart()
        },
        groups: {
            deep: true,
            handler() {
                this.renderChart()
            }
        },
        percent() {
            this.renderChart()
        },
        unit() {
            this.renderChart()
        }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const names = this.categories.length ? this.categories : []
            const groups = this.groups
            const suffix = this.unit || ''
            const flat = groups.reduce((list, item) => list.concat(item.data || []), [])
            const hasNegative = flat.some(value => Number(value) < 0)
            let series
            if (hasNegative) {
                series = groups.map(item => ({
                    name: item.name,
                    type: 'bar',
                    barWidth: 22,
                    data: item.data,
                    itemStyle: { color: item.color }
                }))
            } else {
                let base = names.map(() => 0)
                series = groups.map((item, index) => {
                    const bar = bar3DSeries({
                        name: item.name,
                        data: item.data,
                        base,
                        color: item.color,
                        barWidth: 22,
                        solid: true,
                        z: 2 + index
                    })
                    base = base.map((value, dataIndex) => value + (Number(item.data[dataIndex]) || 0))
                    return bar
                })
            }
            const axis = {
                axisLabel: axisLabel({
                    color: '#7f97bd',
                    fontSize: 12,
                    formatter: value => (this.percent ? `${value}%` : value)
                }),
                splitLine: splitLine('rgba(214,229,247,0.9)')
            }
            if (!hasNegative) axis.min = 0
            if (!flat.length) axis.max = this.percent ? 100 : 10

            this.chart.setOption({
                animationDuration: 600,
                legend: {
                    top: 0,
                    left: 'center',
                    icon: 'roundRect',
                    itemWidth: 8,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { color: '#7f97bd', fontSize: 12 },
                    data: groups.map(item => item.name)
                },
                tooltip: tooltip({
                    formatter: params => {
                        const visible = params.filter(point => Array.isArray(point.value))
                        if (!visible.length) return ''
                        return [visible[0].axisValue, ...visible.map(
                            point => `${point.marker}${point.seriesName}：${point.value[2]}${suffix}`
                        )].join('<br />')
                    }
                }),
                grid: grid({ left: 8, right: 12, top: 30, bottom: 4, containLabel: true }),
                xAxis: categoryAxis(names, {
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis(axis),
                series
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.other-investment-bar {
    width: 100%;
    height: 100%;
    min-height: 0;
}
</style>
