<template>
    <div ref="chart" class="intercity-analysis-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { buildAnalysisOption } from '../../intercityAnalysis'

export default {
    name: 'IntercityAnalysisChart',
    mixins: [EChartMixin, CylinderBarMixin],
    props: {
        rows: {
            type: Array,
            required: true
        }
    },
    watch: {
        rows() {
            this.renderChart()
        }
    },
    mounted() {
        this.initBarChart(this.$refs.chart, () => this.getOption())
    },
    methods: {
        getOption() {
            return buildAnalysisOption(this.rows)
        },
        renderChart() {
            if (!this.chart) return
            this.renderBarChart(this.getOption())
        }
    }
}
</script>

<style lang="scss" scoped>
.intercity-analysis-chart {
    width: 100%;
    height: 100%;
}
</style>
