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
import { totalOf } from './region'

export default {
    name: 'RegionChart',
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
    data() {
        return {
            chart: null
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
        this.disposeChart()
    },
    mounted() {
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
        disposeChart() {
            const el = this.$refs.wrap
            if (el && this.$Erd) {
                this.$Erd.uninstall(el)
            }
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        renderChart() {
            const el = this.$refs.wrap
            if (!el) return
            if (!this.chart) {
                this.chart = echarts.init(el)
                // 点击画布任意区域（扇区/柱子/空白）都向外派发，供上层打开明细弹窗
                this.chart.getZr().on('click', this.handleChartClick)
                this.$Erd.listenTo(el, () => {
                    if (this.chart) this.chart.resize()
                })
            }
            const option = this.getOption()
            if (this.type === 'bar') {
                // 先清空可能残留的 grid3D，下一帧再设置，确保柱状图升起（渲染）动画正常播放
                // （从 3D 饼图切到柱状图时，grid3D→grid 同帧重建会吃掉 pictorialBar 的入场动画）
                this.chart.clear()
                const version = this._renderVersion || 0
                this._barRafId = requestAnimationFrame(() => {
                    if (this._destroyed || version !== this._renderVersion || !this.chart) return
                    this.chart.setOption(option)
                })
            } else {
                this.chart.setOption(option, true)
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
                series: this.getPie3DSeries(data, total)
            }
        },
        // 参考 service-area Panel03 的实现：每个扇区由正面（外立面）/ 背面（内立面）/
        // 上面（顶环面）/ 左侧立面 / 右侧立面共 5 个参数曲面构成，与 echarts-gl 注册实例一致。
        getPie3DSeries(data, total) {
            const radius = 0.75
            const minHeight = 0.2
            const maxHeight = 0.4
            const maxValue = Math.max(...data.map(item => Number(item.value) || 0), 1)
            // 曲面采样密度：与 Pie3DChart 对齐，360 段已足够平滑，避免顶点过多导致切换卡顿
            const step = Math.PI * 2 / 360
            // 与下一扇区轻微重叠的角度，用于盖住相邻 surface 接缝处透出的透明细缝
            const overlap = 0.008
            let startAngle = -Math.PI / 2
            let endAngle = -Math.PI / 2
            const series = []
            data.forEach((item, index) => {
                const ratio = total ? item.value / total : 0
                const angle = Math.PI * 2 * ratio
                startAngle = endAngle
                // 最后一块精确闭合到 2π - π/2，避免浮点误差留缝
                endAngle = index >= data.length - 1 ? Math.PI * 2 - Math.PI / 2 : startAngle + angle
                // 绘制范围向右多延伸 overlap，与下一扇区重叠，遮盖接缝透明缝
                const drawEnd = endAngle + overlap
                // 各扇区高度按数值大小在 minHeight~maxHeight 间取值
                const height = minHeight + (item.value / maxValue) * (maxHeight - minHeight)
                const base = {
                    type: 'surface',
                    name: item.name,
                    wireframe: { show: false },
                    parametric: true,
                    shading: 'lambert',
                    itemStyle: {
                        color: item.color,
                        shininess: 40,
                        reflectivity: 0.3
                    }
                }
                // 正面（外立面）
                series.push({
                    ...base,
                    parametricEquation: {
                        u: { min: startAngle, max: drawEnd, step },
                        v: { min: 0, max: height, step: height },
                        x: (u, v) => Math.sin(u),
                        y: (u, v) => Math.cos(u),
                        z: (u, v) => v
                    }
                })
                // 背面（内立面）
                series.push({
                    ...base,
                    parametricEquation: {
                        u: { min: startAngle, max: drawEnd, step },
                        v: { min: 0, max: height, step: height },
                        x: (u, v) => radius * Math.sin(u),
                        y: (u, v) => radius * Math.cos(u),
                        z: (u, v) => v
                    }
                })
                // 上面（顶环面）
                series.push({
                    ...base,
                    parametricEquation: {
                        u: { min: startAngle, max: drawEnd, step },
                        v: { min: 0, max: height, step: height },
                        x: (u, v) => v === 0 ? radius * Math.sin(u) : Math.sin(u),
                        y: (u, v) => v === 0 ? radius * Math.cos(u) : Math.cos(u),
                        z: (u, v) => height
                    }
                })
                // 左侧立面
                series.push({
                    ...base,
                    parametricEquation: {
                        u: { min: 0, max: height, step: 0.01 },
                        v: { min: 0, max: 1, step: 1 },
                        x: (u, v) => v === 0 ? radius * Math.sin(startAngle) : Math.sin(startAngle),
                        y: (u, v) => v === 0 ? radius * Math.cos(startAngle) : Math.cos(startAngle),
                        z: (u, v) => u
                    }
                })
                // 右侧立面
                series.push({
                    ...base,
                    parametricEquation: {
                        u: { min: 0, max: height, step: 0.01 },
                        v: { min: 0, max: 1, step: 1 },
                        x: (u, v) => v === 0 ? radius * Math.sin(drawEnd) : Math.sin(drawEnd),
                        y: (u, v) => v === 0 ? radius * Math.cos(drawEnd) : Math.cos(drawEnd),
                        z: (u, v) => u
                    }
                })
            })
            return series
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

            // 由主色派生伪3D三色：顶面最浅、正面主色、右侧面偏暗
            // 兼容 #rgb / #rrggbb，非法值回退为灰蓝
            const normalizeHex = (hex) => {
                const s = String(hex || '').replace('#', '')
                const full = s.length === 3 ? s.split('').map(c => c + c).join('') : s
                return /^[0-9a-f]{6}$/i.test(full) ? full : '8fa8c8'
            }
            const mix = (hex, target, r) => {
                const n = parseInt(normalizeHex(hex), 16)
                const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
                const t = target === 'white' ? [255, 255, 255] : [0, 0, 0]
                const out = c.map((v, i) => Math.round(v + (t[i] - v) * r))
                return '#' + out.map(x => x.toString(16).padStart(2, '0')).join('')
            }
            const lighten = (hex, r) => mix(hex, 'white', r)
            const darken = (hex, r) => mix(hex, 'black', r)

            // 三色伪3D柱：顶面最浅(top) / 正面主色(front) / 右侧面偏暗(side)
            const cubeImage = (top, front, side) => {
                const svg = [
                    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="100" viewBox="0 0 14 100" preserveAspectRatio="none">',
                    `<path d="M0,2 L4,0 L14,0 L10,2 Z" fill="${top}"/>`,
                    `<path d="M0,2 L10,2 L10,100 L0,100 Z" fill="${front}"/>`,
                    `<path d="M10,2 L14,0 L14,98 L10,100 Z" fill="${side}"/>`,
                    '</svg>'
                ].join('')
                return `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
            }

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
                grid: { left: 4, right: 8, top: 22, bottom: 4, containLabel: true },
                tooltip: {
                    trigger: 'axis',
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const p = params.find(x => x.value !== '-' && x.value !== undefined)
                        if (!p) return ''
                        const item = data[p.dataIndex] || {}
                        const percent = total ? (((Number(item.value) || 0) / total) * 100).toFixed(1) : '0.0'
                        return `${item.name}：${item.value}个 ${percent}%`
                    }
                },
                xAxis: {
                    type: 'category',
                    data: data.map(i => i.name),
                    axisLine: { lineStyle: { color: '#a9c6ee' }},
                    axisTick: { show: false },
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                },
                yAxis: {
                    type: 'value',
                    min: 0,
                    max: axisMax,
                    interval: 2,
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: { color: '#4a5b7d', fontSize: 10 },
                    splitLine: { lineStyle: { color: 'rgba(150, 183, 232, 0.25)', type: 'dashed' }}
                },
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
