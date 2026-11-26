<template>
    <div ref="chart" class="trend-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildOption } from './trend'

export default {
    name: 'TrendChart',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Object,
            required: true
        }
    },
    watch: {
        // 父级传入的是静态 chartData 中不同 key 的对象引用，切 tab 时引用即变化
        data() {
            this.render()
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => {
            // 点击画布（柱状图/折线/空白）都向外派发，供上层打开明细弹窗
            this.chart.getZr().on('click', this.handleChartClick)
            this.render()
        })
    },
    methods: {
        handleChartClick() {
            this.$emit('chart-click')
        },
        render() {
            if (this.chart) {
                this.chart.setOption(buildOption(this.data), true)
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
