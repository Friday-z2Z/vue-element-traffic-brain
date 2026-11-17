<template>
    <div ref="chart" class="trend-chart" />
</template>

<script>
import { buildOption } from './trend'

export default {
    name: 'TrendChart',
    props: {
        data: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            chart: null
        }
    },
    watch: {
        // 父级传入的是静态 chartData 中不同 key 的对象引用，切 tab 时引用即变化，
        // 无需 deep 监听（deep 会对大对象逐字段追踪，数据变动时触发多余重绘）
        data() {
            this.render()
        }
    },
    mounted() {
        this.chart = this.$Echarts.init(this.$refs.chart, 'purple-light')
        this.render()
        // 点击画布（柱状图/折线/空白）都向外派发，供上层打开明细弹窗
        this.chart.getZr().on('click', this.handleChartClick)
        // 容器尺寸变化时重绘（大屏面板宽度/高度调整、内容增删等）
        this.$Erd.listenTo(this.$refs.chart, this.resize)
    },
    beforeDestroy() {
        this.$Erd.uninstall(this.$refs.chart)
        if (this.chart) {
            this.chart.dispose()
            this.chart = null
        }
    },
    methods: {
        handleChartClick() {
            this.$emit('chart-click')
        },
        render() {
            if (this.chart) {
                this.chart.setOption(buildOption(this.data), true)
            }
        },
        resize() {
            if (this.chart) {
                this.chart.resize()
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.trend-chart {
    width: 100%;
    height: 150px;
    cursor: pointer;
}
</style>
