<template>
    <div ref="chart" class="supply-bar-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { buildFreightOption } from './data'

export default {
    name: 'SupplyBarChart',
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
            return buildFreightOption(this.rows)
        },
        renderChart() {
            if (!this.chart) return
            this.renderBarChart(this.getOption())
        }
    }
}
</script>

<style lang="scss" scoped>
.supply-bar-chart {
    width: 100%;
    height: 100%;
}
</style>
