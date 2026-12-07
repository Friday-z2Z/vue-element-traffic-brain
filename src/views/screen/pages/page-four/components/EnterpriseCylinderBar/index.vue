<template>
    <div class="enterprise-progress-bars">
        <div class="enterprise-progress-bars__legend">
            <div v-for="item in series" :key="item.name" class="enterprise-progress-bars__legend-item">
                <i :style="{ background: item.topColor || item.color }" />
                <span>{{ item.name }}</span>
            </div>
        </div>
        <div ref="chart" class="enterprise-progress-bars__chart" />
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { axisLabel, axisLine, categoryAxis, entryAnimation, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { darken } from '@/views/screen/utils/pseudo3D'

const BAR_WIDTH = 16
// 参考实现以柱宽 30 为基准：底座 30×10、顶盖 26×(10×26/30)，按柱宽等比缩放
const CAP_SCALE = BAR_WIDTH / 30
const BOTTOM_CAP_SIZE = [BAR_WIDTH, 10 * CAP_SCALE]
const TOP_CAP_SIZE = [BAR_WIDTH - 1, 10 * CAP_SCALE]
const OFFSETS = [-BAR_WIDTH / 2 - 2, BAR_WIDTH / 2 + 2]

const toHex = (value) => {
    const rgba = String(value || '').match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i)
    if (!rgba) return value
    return `#${[rgba[1], rgba[2], rgba[3]].map(n => Number(n).toString(16).padStart(2, '0')).join('')}`
}

const buildTone = (value) => {
    const base = toHex(value || '#30E4FF')
    const dark = darken(base, 0.2)
    return {
        base,
        gradient: {
            type: 'linear',
            x: 0,
            x2: 1,
            y: 0,
            y2: 0,
            colorStops: [
                { offset: 0, color: dark },
                { offset: 0.5, color: dark },
                { offset: 0.5, color: base },
                { offset: 1, color: base }
            ]
        }
    }
}

export default {
    name: 'EnterpriseCylinderBar',
    mixins: [EChartMixin, CylinderBarMixin],
    props: {
        names: {
            type: Array,
            default: () => []
        },
        series: {
            type: Array,
            default: () => []
        },
        max: {
            type: Number,
            default: 800
        },
        interval: {
            type: Number,
            default: 200
        }
    },
    watch: {
        names() {
            this.renderBarChart(this.getOption())
        },
        series() {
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
            return {
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        if (!params.length) return ''
                        return [params[0].axisValue, ...params.map(
                            point => `${point.marker}${point.seriesName}：${point.value}`
                        )].join('<br />')
                    }
                }),
                grid: grid({ left: 0, right: 0, top: 24, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(this.names, {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({ fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: this.max,
                    interval: this.interval,
                    axisLabel: axisLabel({ fontSize: 12 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: this.series.flatMap((item, index) => {
                    const tone = buildTone(item.topColor || item.color)
                    const offset = OFFSETS[index] || 0
                    const data = item.data || []
                    // 柱身 / 顶盖 / 底盖同一槽位，靠 symbolOffset.x 区分两组柱
                    const common = {
                        barWidth: BAR_WIDTH,
                        barGap: '-100%',
                        ...entryAnimation()
                    }
                    const silent = { tooltip: { show: false } }

                    return [
                        {
                            name: item.name,
                            type: 'pictorialBar',
                            data,
                            symbol: 'rect',
                            symbolSize: [BAR_WIDTH, '100%'],
                            symbolOffset: [offset, 0],
                            itemStyle: { color: tone.gradient },
                            ...common,
                            z: 1 + index * 3
                        },
                        {
                            name: `${item.name}底座`,
                            type: 'pictorialBar',
                            data,
                            symbol: 'diamond',
                            symbolPosition: 'start',
                            symbolSize: BOTTOM_CAP_SIZE,
                            symbolOffset: [offset, '50%'],
                            itemStyle: { color: tone.gradient },
                            ...common,
                            ...silent,
                            z: 2 + index * 3
                        },
                        {
                            name: `${item.name}顶盖`,
                            type: 'pictorialBar',
                            data,
                            symbol: 'diamond',
                            symbolPosition: 'end',
                            symbolSize: TOP_CAP_SIZE,
                            symbolOffset: [offset, '-75%'],
                            itemStyle: { color: tone.base, borderColor: tone.base, borderWidth: 2 },
                            ...common,
                            ...silent,
                            z: 3 + index * 3
                        }
                    ]
                })
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
