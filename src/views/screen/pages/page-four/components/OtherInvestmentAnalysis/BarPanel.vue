<template>
    <div ref="chart" class="other-investment-bar" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import { districts, segments } from './data'

export default {
    name: 'OtherInvestmentBar',
    mixins: [EChartMixin],
    data() {
        return { districts, segments }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            let base = this.districts.map(() => 0)
            const series = this.segments.map((item, index) => {
                const bar = bar3DSeries({
                    name: item.name,
                    data: item.data,
                    base,
                    color: item.color,
                    barWidth: 22,
                    solid: true,
                    z: 2 + index
                })
                base = base.map((value, dataIndex) => value + item.data[dataIndex])
                return bar
            })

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
                    data: this.segments.map(item => item.name)
                },
                tooltip: tooltip({
                    formatter: params => {
                        const visible = params.filter(point => Array.isArray(point.value))
                        if (!visible.length) return ''
                        return [visible[0].axisValue, ...visible.map(
                            point => `${point.marker}${point.seriesName}：${point.value[2]}%`
                        )].join('<br />')
                    }
                }),
                grid: grid({ left: 8, right: 8, top: 30, bottom: 4 }),
                xAxis: categoryAxis(this.districts, {
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 100,
                    interval: 10,
                    axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12, formatter: value => `${value}%` }),
                    splitLine: splitLine('rgba(214,229,247,0.9)')
                }),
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
