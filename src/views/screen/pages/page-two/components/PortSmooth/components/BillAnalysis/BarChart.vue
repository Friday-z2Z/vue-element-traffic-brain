<template>
    <div ref="chart" class="bill-bar-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildBarOption } from './data'

export default {
    name: 'BillBarChart',
    mixins: [EChartMixin],
    props: {
        rows: {
            type: Array,
            required: true
        },
        color: {
            type: String,
            default: '#2F6BFF'
        }
    },
    watch: {
        rows() {
            this.renderChart(true)
        },
        color() {
            this.renderChart(true)
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart(replay = false) {
            if (!this.chart) return
            // custom 系列按索引复用时不重播 enterAnimation；clear 后重建才能再次从基线生长
            if (replay) this.chart.clear()
            this.chart.setOption(buildBarOption(this.rows, this.color), true)
        }
    }
}
</script>

<style lang="scss" scoped>
.bill-bar-chart {
    width: 100%;
    height: 100%;
}
</style>
