<template>
    <div ref="chart" class="road-public-bar" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { cylinderBarSeries } from '@/views/screen/utils/cylinderBar'
import { lighten, darken } from '@/views/screen/utils/pseudo3D'
import industryRecords from '../../industry/records'
import { months, barSeries } from './data'

// 颜色与饼图四类保持一致：轨道交通 / 公共汽电车 / 出租网约车 / 公共自行车
const TONE_CONFIG = [
    { base: '#12b886', mid: 'rgba(114,224,188,0.7)' },
    { base: '#2f6bff', mid: 'rgba(120,182,240,0.7)' },
    { base: '#f5a623', mid: 'rgba(252,200,108,0.7)' },
    { base: '#f04867', mid: 'rgba(250,150,165,0.7)' }
]
const TONES = TONE_CONFIG.map(item => ({
    stops: [['0%', item.base], ['50%', item.mid], ['100%', item.base]],
    capTop: lighten(item.base, 0.32),
    capBottom: darken(item.base, 0.22)
}))
const BAR_WIDTH = 10
const GROUP_GAP = 3
const OFFSETS = TONE_CONFIG.map((_, index) => (index - (TONE_CONFIG.length - 1) / 2) * (BAR_WIDTH + GROUP_GAP))

export default {
    name: 'RoadPublicBar',
    mixins: [EChartMixin, CylinderBarMixin, industryRecords],
    data() {
        return { months, barSeries }
    },
    watch: {
        records() {
            if (this.chart) this.chart.setOption(this.getOption(), true)
        }
    },
    mounted() {
        this.initBarChart(this.$refs.chart, () => this.getOption())
    },
    methods: {
        getOption() {
            const series = this.shell(this.barSeries).flatMap((item, index) => cylinderBarSeries({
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
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const visible = params.filter(point => point.seriesName && !/顶盖|底盖/.test(point.seriesName))
                        if (!visible.length) return ''
                        return [visible[0].axisValue, ...visible.map(
                            point => `${point.marker}${point.seriesName}：${point.value}`
                        )].join('<br />')
                    }
                }),
                grid: grid({ left: 8, right: 8, top: 28, bottom: 4, containLabel: true }),
                xAxis: categoryAxis(this.months, {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({ fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 150,
                    interval: 30,
                    axisLabel: axisLabel({ fontSize: 12 }),
                    splitLine: splitLine()
                }),
                series
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.road-public-bar {
    width: 100%;
    height: 100%;
    min-height: 0;
}
</style>
