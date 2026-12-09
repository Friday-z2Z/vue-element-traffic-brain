<template>
    <div ref="chart" class="other-service-bar" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { cylinderBarSeries } from '@/views/screen/utils/cylinderBar'
import { lighten, darken } from '@/views/screen/utils/pseudo3D'

const TONE_CONFIG = [
    { base: '#2f6bff', mid: 'rgba(120,182,240,0.7)' },
    { base: '#ffa53d', mid: 'rgba(255,205,106,0.7)' },
    { base: '#8dbcf7', mid: 'rgba(180,214,250,0.7)' }
]
const TONES = TONE_CONFIG.map(item => ({
    stops: [['0%', item.base], ['50%', item.mid], ['100%', item.base]],
    capTop: lighten(item.base, 0.32),
    capBottom: darken(item.base, 0.22)
}))
const BAR_WIDTH = 12
const GROUP_GAP = 3
const OFFSETS = TONE_CONFIG.map((_, index) => (index - (TONE_CONFIG.length - 1) / 2) * (BAR_WIDTH + GROUP_GAP))

export default {
    name: 'OtherServiceBar',
    mixins: [EChartMixin, CylinderBarMixin],
    props: {
        names: {
            type: Array,
            default: () => []
        },
        series: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return { TONE_CONFIG }
    },
    watch: {
        names() {
            this.renderBarChart(this.getOption())
        },
        series() {
            this.renderBarChart(this.getOption())
        }
    },
    mounted() {
        this.initBarChart(this.$refs.chart, () => this.getOption())
    },
    methods: {
        getOption() {
            const series = this.series.flatMap((item, index) => cylinderBarSeries({
                name: item.name,
                data: item.data,
                tone: TONES[index],
                width: BAR_WIDTH,
                barWidth: BAR_WIDTH
            }).map(bar => {
                if (bar.symbolPosition) {
                    return {
                        ...bar,
                        barWidth: BAR_WIDTH,
                        barGap: '-100%',
                        symbolSize: [BAR_WIDTH, BAR_WIDTH / 2],
                        symbolOffset: [OFFSETS[index], bar.symbolPosition === 'end' ? '-50%' : '50%']
                    }
                }
                return {
                    ...bar,
                    barWidth: BAR_WIDTH,
                    barGap: '-100%',
                    symbolOffset: [OFFSETS[index], 0],
                    itemStyle: { color: TONE_CONFIG[index].base }
                }
            }))

            return {
                legend: {
                    top: 0,
                    left: 'center',
                    icon: 'roundRect',
                    itemWidth: 8,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { color: '#7f97bd', fontSize: 12 },
                    data: this.series.map(item => item.name)
                },
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const visible = params.filter(point => point.seriesName && !/顶盖|底盖/.test(point.seriesName))
                        if (!visible.length) return ''
                        return [visible[0].axisValue, ...visible.map(
                            point => `${point.marker}${point.seriesName}：${point.value}%`
                        )].join('<br />')
                    }
                }),
                grid: grid({ left: 8, right: 8, top: 28, bottom: 4, containLabel: true }),
                xAxis: categoryAxis(this.names, {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 100,
                    interval: 20,
                    axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12, formatter: value => `${value}%` }),
                    splitLine: splitLine('rgba(214,229,247,0.9)')
                }),
                series
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.other-service-bar {
    width: 100%;
    height: 100%;
    min-height: 0;
}
</style>
