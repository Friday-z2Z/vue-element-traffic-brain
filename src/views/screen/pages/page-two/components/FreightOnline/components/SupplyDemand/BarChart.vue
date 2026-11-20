<template>
    <div ref="chart" class="supply-bar-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildFreightOption } from './data'

export default {
    name: 'SupplyBarChart',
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
                this.chart.setOption(buildFreightOption(this.rows), true)
            }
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
