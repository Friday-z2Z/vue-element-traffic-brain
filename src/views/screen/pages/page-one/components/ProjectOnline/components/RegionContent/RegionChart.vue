<template>
    <div ref="wrap" class="region-chart" />
</template>

<script>
// 3D 饼图依赖 echarts-gl；echarts-gl 内部是从 'echarts/lib/echarts' 引入并注册 grid3D / surface 组件。
// 因此这里也必须引用 'echarts/lib/echarts'，而不能用 'echarts'（它的 module 入口是 index.js），
// 否则 webpack 会把两者当作不同模块、生成两个独立的 echarts 实例，
// 导致 echarts-gl 注册到的实例与 init 用的实例不一致、grid3D 无法生效，3D 饼图空白。
import * as echarts from 'echarts/lib/echarts'
import 'echarts-gl'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildPie3DSeries, addPie3DListener } from '@/views/screen/utils/pie3D'
import { cubeImage, darken, lighten } from '@/views/screen/utils/pseudo3D'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { totalOf } from './region'

export default {
    name: 'RegionChart',
    mixins: [EChartMixin],
    props: {
        type: {
            type: String,
            default: 'pie'
        },
        data: {
            type: Array,
            default: () => []
        }
    },
    watch: {
        // type 与 data 可能同帧变化，合并为一个 watch，避免触发两次 render
        type: 'scheduleRender',
        data: 'scheduleRender'
    },
    beforeDestroy() {
        this._destroyed = true
        this._renderVersion = (this._renderVersion || 0) + 1
        if (this._rafId) cancelAnimationFrame(this._rafId)
        if (this._barRafId) cancelAnimationFrame(this._barRafId)
        this.destroyChart()
    },
    mounted() {
        // echarts-gl 扩展的是 echarts/lib/echarts 实例，需用自定义 init 保持实例一致
        this.initChart(this.$refs.wrap, undefined, el => echarts.init(el))
        // 点击画布任意区域（扇区/柱子/空白）都向外派发，供上层打开明细弹窗
        this.chart.getZr().on('click', this.handleChartClick)
        this.renderChart()
    },
    methods: {
        // 合并 type/data 的变更到一次渲染；rAF 回调校验版本，防止销毁后或旧帧覆盖新帧
        scheduleRender() {
            this._renderVersion = (this._renderVersion || 0) + 1
            const version = this._renderVersion
            if (this._rafId) cancelAnimationFrame(this._rafId)
            this._rafId = requestAnimationFrame(() => {
                if (this._destroyed || version !== this._renderVersion || !this.chart) return
                this.renderChart()
            })
        },
        handleChartClick() {
            this.$emit('chart-click')
        },
        renderChart() {
            const option = this.getOption()
            if (this.type === 'bar') {
                // 切到柱状图时解绑饼图交互，避免残留的 click / mouseover 把旧 series 写回
                this.chart.off('click')
                this.chart.off('mouseover')
                this.chart.off('globalout')
                // 先清空可能残留的 grid3D，下一帧再设置，确保柱状图升起（渲染）动画正常播放
                // （从 3D 饼图切到柱状图时，grid3D→grid 同帧重建会吃掉 pictorialBar 的入场动画）
                this.chart.clear()
                this._lastType = 'bar'
                const version = this._renderVersion || 0
                this._barRafId = requestAnimationFrame(() => {
                    if (this._destroyed || version !== this._renderVersion || !this.chart) return
                    this.chart.setOption(option)
                })
            } else {
                // 饼图内切换类别时按 series id 替换，增减的扇形单独增删，
                // 不清空 grid3D / 不整体重建场景，避免数据长度变化（促开工等分类）时闪屏。
                const samePie = this._lastType === 'pie'
                this.chart.setOption(option, samePie ? { replaceMerge: ['series'] } : true)
                addPie3DListener(this.chart, option)
                this._lastType = 'pie'
                this._lastPieData = this.data.map(item => ({ value: item.value }))
            }
        },
        getOption() {
            return this.type === 'bar' ? this.getBarOption() : this.getPie3DOption()
        },
        getTotal() {
            return totalOf(this.data)
        },
        getPie3DOption() {
            const data = this.data
            const total = this.getTotal()
            return {
                tooltip: {
                    formatter: e => {
                        const item = data.find(d => d.name === e.seriesName) || {}
                        const percent = total ? ((item.value / total) * 100).toFixed(1) : '0.0'
                        return `${e.marker}${e.seriesName}<br />${item.value || 0}个 ${percent}%`
                    }
                },
                xAxis3D: { min: -1, max: 1 },
                yAxis3D: { min: -1, max: 1 },
                zAxis3D: { min: 0, max: 1 },
                grid3D: {
                    show: false,
                    boxHeight: 40,
                    top: '-14%',
                    left: '0%',
                    width: '100%',
                    height: '100%',
                    viewControl: {
                        rotateSensitivity: [1, 0],
                        zoomSensitivity: 0,
                        distance: 118,
                        panSensitivity: 0,
                        alpha: 20,
                        beta: 0,
                        autoRotate: false
                    }
                },
                light: {
                    main: {
                        intensity: 2, // 光照强度
                        shadow: false,
                        alpha: 90, // 高度角（固定）
                        beta: 0, // 方向角（固定）
                        color: '#fff'
                    },
                    ambient: {
                        intensity: 0.8 // 环境光
                    }
                },
                series: buildPie3DSeries(data, {
                    innerRadius: 0.75,
                    step: Math.PI * 2 / 360,
                    overlap: 0.008,
                    minHeight: 0.2,
                    maxHeight: 0.4
                })
            }
        },
        // 区域占比柱状图：伪3D 柱，与「开工完工趋势」最初一版一致——
        // 顶面最浅(top) / 正面主色(front) / 右侧面偏暗(side)。
        // 固定左→右 11 色；每根柱一个 pictorialBar 系列，stack 回同一槽位，附带原生升起动画。
        getBarOption() {
            const data = this.data
            const total = this.getTotal()
            const maxValue = Math.max(...data.map(i => i.value), 0)
            // y 轴上界取到 2 的倍数，保证刻度是 0/2/4/6/8 这类整齐值
            const axisMax = Math.max(2, Math.ceil(maxValue / 2) * 2)

            // 左→右固定配色（按地区顺序）
            const barColors = ['#4B93F5', '#F4A24A', '#22C7A5', '#88B5F8', '#F18C32', '#55BD79', '#3F6C89', '#F24E6B', '#A9C8F5', '#253E67', '#5B9CF5']

            // 每根柱一个 pictorialBar 系列，stack 让它们重叠到同一 category 槽位（不并排）
            const series = data.map((region, idx) => {
                const color = barColors[idx] || region.color || '#3a8bff'
                const top = lighten(color, 0.4)
                const front = color
                const side = darken(color, 0.25) // 右侧面偏暗
                return {
                    name: region.name,
                    type: 'pictorialBar',
                    stack: 'region',
                    symbol: cubeImage(top, front, side),
                    symbolSize: ['55%', '100%'],
                    symbolPosition: 'start',
                    symbolClip: true,
                    data: data.map(r => r.name === region.name ? r.value : '-'),
                    label: {
                        show: true,
                        position: 'top',
                        color: '#3a4a6b',
                        fontSize: 11,
                        fontWeight: 600,
                        formatter: p => (p.value === '-' ? '' : p.value)
                    },
                    animation: true,
                    animationDuration: 900,
                    animationEasing: 'cubicOut'
                }
            })

            return {
                grid: grid({ left: 4, right: 8, top: 22, bottom: 4 }),
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const p = params.find(x => x.value !== '-' && x.value !== undefined)
                        if (!p) return ''
                        const item = data[p.dataIndex] || {}
                        const percent = total ? (((Number(item.value) || 0) / total) * 100).toFixed(1) : '0.0'
                        return `${item.name}：${item.value}个 ${percent}%`
                    }
                }),
                xAxis: categoryAxis(data.map(i => i.name), {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({ fontSize: 10, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: axisMax,
                    interval: 2,
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(150, 183, 232, 0.25)')
                }),
                series
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.region-chart {
    width: 100%;
    height: 100%;
}
</style>
