<template>
    <div class="enterprise-progress-bars">
        <div v-if="showLegend" class="enterprise-progress-bars__legend">
            <div v-for="item in legendItems" :key="item.name" class="enterprise-progress-bars__legend-item">
                <i :style="{ background: item.topColor || item.color }" />
                <span>{{ item.name }}</span>
            </div>
        </div>
        <div ref="chart" class="enterprise-progress-bars__chart" />
    </div>
</template>

<script>
import * as echarts from 'echarts/core'
import { DataZoomSliderComponent } from 'echarts/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { lighten, normalizeHex } from '@/views/screen/utils/pseudo3D'

const BAR_WIDTH = 16
echarts.use([DataZoomSliderComponent])
const OBLIQUE = 4
const OFFSETS = [-BAR_WIDTH / 2 - 3, BAR_WIDTH / 2 + 3]

const CubeFront = echarts.graphic.extendShape({
    shape: { x: 0, y: 0 },
    buildPath(ctx, shape) {
        const base = shape.xAxisPoint
        const c0 = [shape.x - BAR_WIDTH / 2, shape.y]
        const c1 = [shape.x + BAR_WIDTH / 2, shape.y]
        const c2 = [base[0] + BAR_WIDTH / 2, base[1]]
        const c3 = [base[0] - BAR_WIDTH / 2, base[1]]
        ctx.moveTo(c0[0], c0[1]).lineTo(c1[0], c1[1])
            .lineTo(c2[0], c2[1]).lineTo(c3[0], c3[1]).closePath()
    }
})

const CubeRight = echarts.graphic.extendShape({
    shape: { x: 0, y: 0 },
    buildPath(ctx, shape) {
        const base = shape.xAxisPoint
        const c0 = [shape.x + BAR_WIDTH / 2, shape.y]
        const c1 = [shape.x + BAR_WIDTH / 2 + OBLIQUE, shape.y - OBLIQUE]
        const c2 = [base[0] + BAR_WIDTH / 2 + OBLIQUE, base[1] - OBLIQUE]
        const c3 = [base[0] + BAR_WIDTH / 2, base[1]]
        ctx.moveTo(c0[0], c0[1]).lineTo(c1[0], c1[1])
            .lineTo(c2[0], c2[1]).lineTo(c3[0], c3[1]).closePath()
    }
})

const CubeTop = echarts.graphic.extendShape({
    shape: { x: 0, y: 0 },
    buildPath(ctx, shape) {
        const c0 = [shape.x - BAR_WIDTH / 2, shape.y]
        const c1 = [shape.x + BAR_WIDTH / 2, shape.y]
        const c2 = [shape.x + BAR_WIDTH / 2 + OBLIQUE, shape.y - OBLIQUE]
        const c3 = [shape.x - BAR_WIDTH / 2 + OBLIQUE, shape.y - OBLIQUE]
        ctx.moveTo(c0[0], c0[1]).lineTo(c1[0], c1[1])
            .lineTo(c2[0], c2[1]).lineTo(c3[0], c3[1]).closePath()
    }
})

echarts.graphic.registerShape('enterpriseCubeFront', CubeFront)
echarts.graphic.registerShape('enterpriseCubeRight', CubeRight)
echarts.graphic.registerShape('enterpriseCubeTop', CubeTop)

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

const toHex = (value) => {
    const rgba = String(value || '').match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i)
    if (!rgba) return value
    return `#${[rgba[1], rgba[2], rgba[3]].map(n => Number(n).toString(16).padStart(2, '0')).join('')}`
}

const buildPalette = (value) => {
    const base = toHex(value || '#2F6BFF')
    const hex = normalizeHex(base)
    const rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
    const rgba = (delta) => `rgba(${rgb.map(c => Math.max(0, Math.min(255, c + delta))).join(',')},1)`
    const vertical = (top, bottom) => new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: top },
        { offset: 1, color: bottom }
    ])
    return {
        front: vertical(lighten(base, 0.25), base),
        right: vertical(rgba(-32), rgba(-8)),
        top: vertical(lighten(base, 0.15), base)
    }
}

const createRenderItem = (palette, offset, showLabel, getBase) => (params, api) => {
    const index = api.value(0)
    const value = api.value(1)
    if (value == null || Number.isNaN(Number(value))) return
    // 堆叠模式：从前序系列累计值处起画（base > 0），否则从 0 起
    const base = typeof getBase === 'function' ? getBase(params) : 0
    const location = api.coord([index, base + value])
    if (!location) return
    const basePoint = api.coord([index, base])
    const x = location[0] + offset
    const shape = {
        api,
        xValue: index,
        yValue: value,
        x,
        y: location[1],
        xAxisPoint: [basePoint[0] + offset, basePoint[1]]
    }
    const delay = 60 + params.dataIndex * 40
    const growFrom = { shape: { ...shape, y: basePoint[1] }}
    const anim = {
        enterFrom: growFrom,
        enterAnimation: { duration: 700, delay }
    }
    const below = value < 0
    const children = [
        { type: 'enterpriseCubeFront', shape, style: { fill: palette.front }, ...anim },
        { type: 'enterpriseCubeRight', shape, style: { fill: palette.right }, ...anim },
        // 顶盖画在柱体顶端（正值=数值端，负值=零轴端）：俯视视角下只有顶盖可见
        { type: 'enterpriseCubeTop', shape: { ...shape, y: below ? basePoint[1] : location[1] }, style: { fill: palette.top }, ...anim }
    ]
    if (showLabel) {
        // 负值柱的数值标签放在柱体末端（零轴）下方，正值柱放在顶部上方
        const below = value < 0
        const labelGap = OBLIQUE * 2 + 6
        children.push({
            type: 'text',
            style: {
                x,
                y: location[1] + (below ? labelGap : -labelGap),
                text: `${value}`,
                fill: '#3a4a6b',
                font: '600 12px "Microsoft YaHei", sans-serif',
                align: 'center',
                verticalAlign: below ? 'top' : 'bottom'
            },
            enterFrom: { style: { opacity: 0 }, y: location[1] + (below ? labelGap : -labelGap + 10) },
            enterAnimation: { duration: 700, delay: delay + 80 }
        })
    }
    return { type: 'group', children }
}

export default {
    name: 'EnterpriseCylinderBar',
    mixins: [EChartMixin],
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
        // 纵轴下限：变化量等含负值的数据传负数（默认 0 保持原行为）；
        // 叠加含负值折线（如环比增速）时也传此值
        min: {
            type: Number,
            default: 0
        },
        interval: {
            type: Number,
            default: 200
        },
        showLegend: {
            type: Boolean,
            default: true
        },
        showLabel: {
            type: Boolean,
            default: false
        },
        // 多系列堆叠：后续系列从前序系列累计值处向上画（对照设计稿的绿柱+红顶段）
        stack: {
            type: Boolean,
            default: false
        },
        // 叠加折线系列（如环比增速）：{ name, color, data }，与立方柱共用类目轴与数值轴
        line: {
            type: Object,
            default: null
        },
        // 折线单独走右轴：{ max, interval }，用于柱/线量级相差较大时（如货运量 vs 周转量）
        lineAxis: {
            type: Object,
            default: null
        },
        // 同比单独走右侧百分比轴，避免和数量级差太大时贴在底部
        rateAxis: {
            type: Boolean,
            default: false
        },
        scrollCategories: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        legendItems() {
            const items = this.series.map(item => ({ name: item.name, color: item.color, topColor: item.topColor }))
            if (this.line && this.line.name) {
                items.push({ name: this.line.name, color: this.line.color, topColor: this.line.color })
            }
            return items
        }
    },
    watch: {
        names() {
            this.renderChart(true)
        },
        series() {
            this.renderChart(true)
        },
        max() {
            this.renderChart(true)
        },
        interval() {
            this.renderChart(true)
        },
        min() {
            this.renderChart(true)
        },
        stack() {
            this.renderChart(true)
        },
        line() {
            this.renderChart(true)
        },
        lineAxis() {
            this.renderChart(true)
        },
        rateAxis() {
            this.renderChart(true)
        },
        scrollCategories() {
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
            const showCategoryScroll = this.scrollCategories && this.names.length > 8
            // 同比系列：名称含「同比」时挂到右侧百分比轴
            const rateIndex = this.rateAxis
                ? this.series.findIndex(item => /同比/.test(item.name || ''))
                : -1
            const rateItem = rateIndex >= 0 ? this.series[rateIndex] : null
            const rateBound = rateItem ? rateExtent(rateItem.data) : null
            const barAxis = valueAxis(Object.assign({
                min: this.min,
                axisLabel: axisLabel({ fontSize: 12 }),
                splitLine: splitLine('rgba(148, 180, 220, 0.3)')
            }, this.max > 0 ? { max: this.max, interval: this.interval } : {}))
            // 右轴：同比百分比轴优先，其次为叠加折线的独立数值轴
            const rightAxis = rateBound
                ? valueAxis({
                    min: rateBound.min,
                    max: rateBound.max,
                    axisLabel: axisLabel({
                        fontSize: 12,
                        color: rateItem.color || '#78B6F0',
                        formatter: value => formatPercentAxis(value)
                    }),
                    splitLine: { show: false }
                })
                : this.lineAxis
                    ? valueAxis({
                        max: this.lineAxis.max,
                        interval: this.lineAxis.interval,
                        axisLabel: axisLabel({ fontSize: 12 }),
                        splitLine: { show: false }
                    })
                    : null
            return {
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        // custom 系列为 [index, value] 数据对，折线为标量：统一取数值维度
                        const points = params.filter(point => {
                            const v = point.value
                            return Array.isArray(v) ? typeof v[1] === 'number' : typeof v === 'number'
                        })
                        if (!points.length) return ''
                        return [points[0].axisValue, ...points.map(point => {
                            const v = Array.isArray(point.value) ? point.value[1] : point.value
                            const suffix = /同比/.test(point.seriesName) ? '%' : ''
                            return `${point.marker}${point.seriesName}：${v}${suffix}`
                        })].join('<br />')
                    }
                }),
                grid: grid({ left: 0, right: 0, top: 24, bottom: showCategoryScroll ? 20 : 0, containLabel: true }),
                dataZoom: showCategoryScroll ? [{
                    type: 'slider',
                    xAxisIndex: 0,
                    startValue: 0,
                    endValue: 7,
                    height: 12,
                    bottom: 0,
                    showDetail: false,
                    showDataShadow: false,
                    zoomLock: true
                }] : [],
                xAxis: categoryAxis(this.names, {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({ fontSize: 12, interval: 0 })
                }),
                // 折线走右轴时补一条隐藏分割线的数值轴
                yAxis: rightAxis ? [barAxis, rightAxis] : barAxis,
                series: this.series.map((item, index) => {
                    // 堆叠或单系列：立方柱居中绘制；非堆叠多系列：按预设偏移并排绘制
                    const offset = this.stack || this.series.length === 1 ? 0 : (OFFSETS[index] || 0)
                    const getBase = this.stack && index > 0
                        ? params => this.series.slice(0, index).reduce(
                            (sum, prev) => sum + (Number(prev.data[params.dataIndex]) || 0), 0)
                        : null
                    return {
                        name: item.name,
                        type: 'custom',
                        yAxisIndex: rateIndex >= 0 ? (index === rateIndex ? 1 : 0) : 0,
                        // 数据对 [类目索引, 数值] + encode：custom 系列参与 axis 触发 tooltip 的前提
                        data: (item.data || []).map((value, dataIndex) => [dataIndex, value]),
                        encode: { x: 0, y: 1 },
                        renderItem: createRenderItem(
                            buildPalette(item.topColor || item.color),
                            offset,
                            this.showLabel,
                            getBase
                        ),
                        itemStyle: { color: item.topColor || item.color },
                        z: 2 + index
                    }
                }).concat(this.line && Array.isArray(this.line.data) ? [{
                    // 叠加折线：置于立方柱之上，走右轴时单独缩放
                    name: this.line.name,
                    type: 'line',
                    smooth: true,
                    symbol: 'emptyCircle',
                    data: this.line.data,
                    yAxisIndex: rateIndex < 0 && this.lineAxis ? 1 : 0,
                    lineStyle: { width: 2, color: this.line.color },
                    itemStyle: { color: this.line.color },
                    z: 10
                }] : [])
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
