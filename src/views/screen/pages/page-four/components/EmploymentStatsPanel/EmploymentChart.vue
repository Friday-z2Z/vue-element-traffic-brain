<template>
    <div ref="chart" class="employment-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildOption } from './chart'

export default {
    name: 'EmploymentChart',
    mixins: [EChartMixin],
    mounted() {
        this.initChartScheduled(this.$refs.chart, this.render)
    },
    methods: {
        render() {
            if (this.chart) this.chart.setOption(buildOption(), true)
        }
    }
}
</script>

<style lang="scss" scoped>
.employment-chart {
    width: 100%;
    height: 100%;
}
</style>
