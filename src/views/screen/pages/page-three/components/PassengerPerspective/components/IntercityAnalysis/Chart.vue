<template>
    <div ref="chart" class="intercity-analysis-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildAnalysisOption } from '../../intercityAnalysis'

export default {
    name: 'IntercityAnalysisChart',
    mixins: [EChartMixin],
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
        this.initChart(this.$refs.chart)
        this.renderChart()
    },
    methods: {
        renderChart() {
            if (this.chart) {
                this.chart.setOption(buildAnalysisOption(this.rows), true)
            }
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
