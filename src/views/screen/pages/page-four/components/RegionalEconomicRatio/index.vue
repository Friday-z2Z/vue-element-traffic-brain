<template>
    <div class="regional-economic-ratio">
        <div class="regional-economic-ratio__legend">
            <div v-for="item in series" :key="item.name" class="regional-economic-ratio__legend-item">
                <i :style="{ background: item.color }" />
                <span>{{ item.name }}</span>
            </div>
        </div>
        <div ref="chart" class="regional-economic-ratio__chart" />
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { cylinderBarSeries } from '@/views/screen/utils/cylinderBar'
import { lighten, darken } from '@/views/screen/utils/pseudo3D'
import { regionNames, regionSeries } from './data'

const TONE_CONFIG = [
    { base: '#117BF4', stops: [['0%', '#117BF4'], ['50%', 'rgba(103,177,252,0.7)'], ['100%', '#117BF4']] },
    { base: '#F5B124', stops: [['0%', '#F5B124'], ['50%', 'rgba(252,200,108,0.7)'], ['100%', '#F5B124']] },
    { base: '#569DC3', stops: [['0%', '#569DC3'], ['50%', 'rgba(142,194,218,0.7)'], ['100%', '#569DC3']] }
]

const TONES = TONE_CONFIG.map(item => ({
    stops: item.stops,
    capTop: lighten(item.base, 0.32),
    capBottom: darken(item.base, 0.22)
}))
const BAR_WIDTH = 14
const OFFSETS = [-BAR_WIDTH - 3, 0, BAR_WIDTH + 3]

export default {
    name: 'RegionalEconomicRatio',
    mixins: [EChartMixin, CylinderBarMixin],
    props: {
        names: { type: Array, default: () => regionNames },
        series: { type: Array, default: () => regionSeries }
    },
    computed: {
        axisScale() {
            const nums = []
            ;(this.series || []).forEach(item => (item.data || []).forEach(value => {
                if (typeof value === 'number') nums.push(value)
            }))
            if (!nums.length || Math.max.apply(null, nums) <= 800) return { max: 800, interval: 200 }
            return {}
        }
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
                        symbolSize: [BAR_WIDTH, BAR_WIDTH / 2],
                        barWidth: BAR_WIDTH,
                        symbolOffset: [OFFSETS[index], bar.symbolPosition === 'end' ? '-50%' : '50%']
                    }
                }
                return { ...bar, symbolOffset: [OFFSETS[index], 0] }
            }))

            return {
                tooltip: tooltip({ axisPointer: { type: 'shadow' }}),
                grid: grid({ left: 0, right: 0, top: 8, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(this.names, {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({ fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis(Object.assign({
                    min: 0,
                    axisLabel: axisLabel({ fontSize: 12 }),
                    splitLine: splitLine()
                }, this.axisScale)),
                series
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
