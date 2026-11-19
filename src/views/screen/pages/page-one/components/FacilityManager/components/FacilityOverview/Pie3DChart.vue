<template>
    <div ref="wrap" class="facility-pie" />
</template>
<script>
// 复用「工程在线 - 区域占比」的 3D 饼图实现：surface 参数曲面拼装扇环，依赖 echarts-gl
import * as echarts from 'echarts/lib/echarts'
import 'echarts-gl'

export default {
    name: 'FacilityPie3DChart',
    props: {
        data: {
            type: Array,
            default: () => []
        },
        // 相机距离：数值越小饼图越大（用于小容器里放大图表）
        distance: {
            type: Number,
            default: 150
        },
        // tooltip 数量单位；默认沿用里程 km，传空串可只显示数值
        unit: {
            type: String,
            default: 'km'
        },
        // 内圈半径比例：0.62 为环形，传 0 得到实心饼图
        innerRadius: {
            type: Number,
            default: 0.62
        }
    },
    data() {
        return { chart: null }
    },
    watch: {
        data: 'renderChart',
        distance: 'renderChart'
    },
    mounted() {
        this.renderChart()
    },
    activated() {
        // keep-alive 恢复时容器尺寸可能已变化，重算一次避免图表尺寸不对
        if (this.chart) this.$nextTick(() => this.chart && this.chart.resize())
    },
    beforeDestroy() {
        if (this.$refs.wrap && this.$Erd) this.$Erd.uninstall(this.$refs.wrap)
        if (this.chart) {
            this.chart.dispose()
            this.chart = null
        }
    },
    methods: {
        renderChart() {
            const el = this.$refs.wrap
            if (!el) return
            if (!this.chart) {
                this.chart = echarts.init(el)
                this.$Erd.listenTo(el, () => {
                    // keep-alive 隐藏期间容器尺寸为 0，跳过以免 resize 成空图
                    if (this.chart && el.offsetWidth > 0 && el.offsetHeight > 0) this.chart.resize()
                })
            }
            this.chart.setOption(this.getOption(), true)
        },
        getOption() {
            const data = this.data
            const total = data.reduce((sum, item) => sum + item.value, 0)
            return {
                tooltip: {
                    formatter: (e) => {
                        const item = data.find(d => d.name === e.seriesName) || {}
                        const percent = total ? ((item.value / total) * 100).toFixed(2) : '0.00'
                        return `${e.marker}${e.seriesName}<br />${item.value || 0}${this.unit ? ' ' + this.unit : ''} ${percent}%`
                    }
                },
                xAxis3D: { min: -1, max: 1 },
                yAxis3D: { min: -1, max: 1 },
                zAxis3D: { min: 0, max: 1 },
                grid3D: {
                    show: false,
                    boxHeight: 40,
                    top: '-8%',
                    left: '0%',
                    width: '100%',
                    height: '100%',
                    viewControl: {
                        rotateSensitivity: [1, 0],
                        zoomSensitivity: 0,
                        distance: this.distance,
                        panSensitivity: 0,
                        alpha: 32,
                        beta: 0,
                        autoRotate: false
                    }
                },
                light: {
                    main: { intensity: 2, shadow: false, alpha: 90, beta: 0, color: '#fff' },
                    ambient: { intensity: 0.8 }
                },
                series: this.getSeries(data, total)
            }
        },
        getSeries(data, total) {
            const radius = Math.max(0, Math.min(this.innerRadius, 0.95))
            const minHeight = 0.16
            const maxHeight = 0.48
            const maxValue = Math.max(...data.map(item => item.value), 1)
            // 曲面采样段数：1200→360，视觉几乎一致但顶点数大幅减少，构建更快
            const step = Math.PI * 2 / 720
            // 相邻扇区多画一点重叠，避免拼接处因抗锯齿出现镂空缝隙
            const overlap = 0.02
            let startAngle = -Math.PI / 2
            let endAngle = -Math.PI / 2
            const series = []
            data.forEach((item, index) => {
                const ratio = total ? item.value / total : 0
                const angle = Math.PI * 2 * ratio
                startAngle = endAngle
                endAngle = index >= data.length - 1 ? Math.PI * 2 - Math.PI / 2 : startAngle + angle
                const drawEnd = endAngle + overlap
                const height = minHeight + (item.value / maxValue) * (maxHeight - minHeight)
                const base = {
                    type: 'surface',
                    name: item.name,
                    wireframe: { show: false },
                    parametric: true,
                    shading: 'lambert',
                    itemStyle: { color: item.color, shininess: 40, reflectivity: 0.3 }
                }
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
                // 实心饼图（innerRadius=0）时不需要内壁
                if (radius > 0) {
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
                }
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
        }
    }
}
</script>
<style lang="scss" scoped>
.facility-pie {
    width: 100%;
    height: 100%;
}
</style>
