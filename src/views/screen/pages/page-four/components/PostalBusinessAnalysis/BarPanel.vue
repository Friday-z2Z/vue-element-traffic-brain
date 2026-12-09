<template>
    <div ref="chart" class="postal-business-bar" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { cylinderBarSeries } from '@/views/screen/utils/cylinderBar'
import { lighten, darken } from '@/views/screen/utils/pseudo3D'

const TONE = {
    base: '#ffb52e',
    mid: 'rgba(255, 205, 106, 0.7)'
}
const TONE_CONFIG = {
    stops: [['0%', TONE.base], ['50%', TONE.mid], ['100%', TONE.base]],
    capTop: lighten(TONE.base, 0.32),
    capBottom: darken(TONE.base, 0.22)
}
const BAR_WIDTH = 22

export default {
    name: 'PostalBusinessBar',
    mixins: [EChartMixin, CylinderBarMixin],
    props: {
        names: {
            type: Array,
            default: () => []
        },
        values: {
            type: Array,
            default: () => []
        },
        max: {
            type: Number,
            default: 16000
        },
        interval: {
            type: Number,
            default: 4000
        }
    },
    watch: {
        values() {
            this.renderBarChart(this.getOption())
        },
        max() {
            this.renderBarChart(this.getOption())
        },
        interval() {
            this.renderBarChart(this.getOption())
        }
    },
    mounted() {
        this.initBarChart(this.$refs.chart, () => this.getOption())
    },
    methods: {
        getOption() {
            const series = cylinderBarSeries({
                name: '业务量',
                data: this.values,
                tone: TONE_CONFIG,
                width: BAR_WIDTH,
                barWidth: BAR_WIDTH
            }).map(bar => {
                if (bar.symbolPosition) {
                    return {
                        ...bar,
                        barWidth: BAR_WIDTH,
                        barGap: '-100%',
                        symbolSize: [BAR_WIDTH, BAR_WIDTH / 2],
                        symbolOffset: [0, bar.symbolPosition === 'end' ? '-50%' : '50%']
                    }
                }
                return {
                    ...bar,
                    barWidth: BAR_WIDTH,
                    barGap: '-100%',
                    symbolOffset: [0, 0],
                    itemStyle: { color: TONE.base }
                }
            })

            return {
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const visible = params.filter(point => point.seriesName && !/顶盖|底盖/.test(point.seriesName))
                        if (!visible.length) return ''
                        return `${visible[0].axisValue}<br />业务量：${visible[0].value}`
                    }
                }),
                grid: grid({ left: 8, right: 8, top: 12, bottom: 4, containLabel: true }),
                xAxis: categoryAxis(this.names, {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: this.max,
                    interval: this.interval,
                    axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }),
                    splitLine: splitLine('rgba(214,229,247,0.9)')
                }),
                series
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.postal-business-bar {
    width: 100%;
    height: 100%;
    min-height: 0;
}
</style>
