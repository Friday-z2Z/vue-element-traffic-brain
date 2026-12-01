<template>
    <div ref="chart" class="intercity-analysis-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { buildAirLineOption, buildAnalysisOption } from '../../intercityAnalysis'

export default {
    name: 'IntercityAnalysisChart',
    mixins: [EChartMixin, CylinderBarMixin],
    props: {
        mode: {
            type: String,
            default: 'road'
        },
        rows: {
            type: Array,
            default: () => []
        },
        line: {
            type: Object,
            default: null
        },
        max: {
            type: Number,
            default: 57
        }
    },
    watch: {
        mode: 'renderChart',
        rows: 'renderChart',
        line: 'renderChart',
        max: 'renderChart'
    },
    mounted() {
        this.initBarChart(this.$refs.chart, () => this.getOption())
    },
    methods: {
        getOption() {
            return this.mode === 'air' && this.line
                ? buildAirLineOption(this.line)
                : buildAnalysisOption(this.rows, this.max)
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
