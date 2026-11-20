<template>
    <div ref="chart" class="registration-analysis__chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildOption } from './chart'

export default {
    name: 'RegistrationAnalysis',
    mixins: [EChartMixin],
    mounted() {
        this.initChart(this.$refs.chart)
        this.renderChart()
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption(buildOption(), true)
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
