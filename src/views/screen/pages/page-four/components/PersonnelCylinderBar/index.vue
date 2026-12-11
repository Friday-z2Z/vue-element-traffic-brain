<template>
    <div class="personnel-cylinder-bar">
        <div class="personnel-cylinder-bar__legend">
            <div v-for="item in series" :key="item.name" class="personnel-cylinder-bar__legend-item">
                <i :style="{ background: item.color }" />
                <span>{{ item.name }}</span>
            </div>
        </div>
        <div ref="chart" class="personnel-cylinder-bar__chart" />
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

const BAR_WIDTH = 16
const OFFSETS = [-BAR_WIDTH / 2 - 2, BAR_WIDTH / 2 + 2]

function rateExtent(data) {
    const nums = (data || []).filter(value => typeof value === 'number' && !Number.isNaN(value))
    if (!nums.length) return { min: 0, max: 10 }
    const low = Math.min(0, ...nums)
    const high = Math.max(0, ...nums)
    const span = high - low || 1
    const pad = span * 0.2
    const min = low < 0 ? low - pad : 0
    const max = high + pad
    return {
        min: Math.floor(min * 10) / 10,
        max: Math.ceil(max * 10) / 10 || 10
    }
}

function formatPercentAxis(value) {
    const num = Number(value)
    if (Number.isNaN(num)) return value
    return `${Math.round(num * 10) / 10}%`
}

export default {
    name: 'PersonnelCylinderBar',
    mixins: [EChartMixin],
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
    watch: {
        names() {
            this.renderChart(true)
        },
        series() {
            this.renderChart(true)
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart(replay = false) {
            if (!this.chart) return
            if (replay) this.chart.clear()
            this.chart.setOption(this.getOption(), true)
        },
        getOption() {
            const rateIndex = this.series.findIndex(item => /同比/.test(item.name || ''))
            const rateItem = rateIndex >= 0 ? this.series[rateIndex] : null
            const rateBound = rateItem ? rateExtent(rateItem.data) : null
            const leftAxis = valueAxis({
                min: 0,
                axisLabel: axisLabel({ fontSize: 12 }),
                splitLine: splitLine('rgba(148, 180, 220, 0.3)')
            })
            const yAxis = rateBound ? [
                leftAxis,
                valueAxis({
                    min: rateBound.min,
                    max: rateBound.max,
                    axisLabel: axisLabel({
                        fontSize: 12,
                        color: rateItem.color || '#FF4E02',
                        formatter: value => formatPercentAxis(value)
                    }),
                    splitLine: { show: false }
                })
            ] : leftAxis
            return {
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const points = (params || []).filter(point => {
                            const value = point.value
                            return Array.isArray(value) ? value[4] === 1 : typeof value === 'number'
                        })
                        if (!points.length) return ''
                        return [points[0].axisValue, ...points.map(point => {
                            const raw = Array.isArray(point.value) ? point.value[2] : point.value
                            const suffix = /同比/.test(point.seriesName) ? '%' : ''
                            return `${point.marker}${point.seriesName}：${raw}${suffix}`
                        })].join('<br />')
                    }
                }),
                grid: grid({ left: 0, right: 0, top: 8, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(this.names, {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({ fontSize: 12, interval: 0 })
                }),
                yAxis,
                series: this.series.map((item, index) => {
                    const rate = index === rateIndex
                    const hasNegative = rate && (item.data || []).some(value => typeof value === 'number' && value < 0)
                    if (hasNegative) {
                        return {
                            name: item.name,
                            type: 'bar',
                            yAxisIndex: 1,
                            barWidth: BAR_WIDTH,
                            data: item.data,
                            itemStyle: { color: item.color }
                        }
                    }
                    const built = bar3DSeries({
                        name: item.name,
                        data: item.data,
                        color: item.color,
                        palette: item.palette,
                        barWidth: BAR_WIDTH,
                        offset: OFFSETS[index],
                        legendColor: item.color
                    })
                    return rate ? Object.assign(built, { yAxisIndex: 1 }) : built
                })
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
