<template>
    <div ref="wrap" class="facility-pie" />
</template>
<script>
// 复用「工程在线 - 区域占比」的 3D 饼图实现：echarts-gl surface 参数曲面拼装扇环
import * as echarts from 'echarts/lib/echarts'
import 'echarts-gl'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildPie3DSeries, addPie3DListener, playPie3DEnter } from '@/views/screen/utils/pie3D'

export default {
    name: 'FacilityPie3DChart',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Array,
            default: () => []
        },
        // 相机距离：数值越小饼图越大。100 可在铺满画布和底部不溢出之间取得平衡；
        // 调用方传值会覆盖默认值，需同步调整对应页面的 :distance。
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
        return {
            prevData: null,
            prevColors: null
        }
    },
    watch: {
        data: 'renderChart',
        distance: 'renderChart',
        innerRadius: 'renderChart'
    },
    mounted() {
        // echarts-gl 扩展的是 echarts/lib/echarts 实例，需保持同一 init 实例。
        // 图表创建排进分帧队列：3D 饼图（shader 编译 + 参数曲面几何）是页签里最重的部分
        this.initChartScheduled(this.$refs.wrap, () => this.renderChart(), undefined, el => echarts.init(el))
    },
    beforeDestroy() {
        // 取消未播完的入场动画，避免销毁后还去 setOption
        if (this.cancelEnter) this.cancelEnter()
        this.cancelEnter = null
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const option = this.getOption()
            // 数据长度一致时按 series id 合并，交给 ECharts 自带动画过渡；
            // 长度或颜色变化时整体替换，避免残留旧扇形或旧材质颜色。
            const colors = this.data.map(item => item.color)
            const firstRender = !Array.isArray(this.prevData)
            const sameLength = Array.isArray(this.prevData) && this.prevData.length === this.data.length
            const sameColors = Array.isArray(this.prevColors) &&
                this.prevColors.length === colors.length &&
                this.prevColors.every((color, index) => color === colors[index])
            this.chart.setOption(option, !(sameLength && sameColors))
            addPie3DListener(this.chart, option)
            this.prevData = this.data.map(item => ({ value: Number(item.value) || 0 }))
            this.prevColors = colors.slice()
            // 入场动画（从中心展开）只在首次绘制时播；之后切换分类/数据时不再整张重画，
            // 走 setOption 合并 → echarts-gl 顶点形变（prevPosition → position）平滑过渡
            if (firstRender) {
                if (this.cancelEnter) this.cancelEnter()
                this.cancelEnter = playPie3DEnter(this.chart, option.series)
            }
        },
        getOption() {
            const data = this.data
            const total = data.reduce((sum, item) => sum + item.value, 0)
            return {
                animationDuration: 800,
                animationDurationUpdate: 600,
                animationEasingUpdate: 'cubicOut',
                tooltip: {
                    formatter: (e) => {
                        const item = data.find(d => d.name === e.seriesName) || {}
                        const percent = total ? ((item.value / total) * 100).toFixed(2) : '0.00'
                        return `${e.marker}${e.seriesName}<br />${item.value || 0}${this.unit ? ' ' + this.unit : ''} ${percent}%`
                    }
                },
                xAxis3D: { min: -1, max: 1 },
                yAxis3D: { min: -1, max: 1 },
                // 饼图实际只占 z=0~0.48，把 z 轴挪到以 0.24 为中心，
                // 让形体落在坐标箱正中，避免透视下偏下、顶部留白且底部溢出。
                zAxis3D: { min: -1, max: 0.34 },
                grid3D: {
                    show: false,
                    boxHeight: 40,
                    // 网格占满画布，保证视口不会裁掉饼图底部
                    top: '0%',
                    left: '0%',
                    width: '100%',
                    height: '100%',
                    viewControl: {
                        rotateSensitivity: [1, 0],
                        zoomSensitivity: 0,
                        distance: this.distance,
                        panSensitivity: 0,
                        alpha: 40,
                        beta: 0,
                        autoRotate: false
                    }
                },
                light: {
                    main: { intensity: 2, shadow: false, alpha: 90, beta: 0, color: '#fff' },
                    ambient: { intensity: 0.8 }
                },
                series: buildPie3DSeries(data, { innerRadius: this.innerRadius })
            }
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
