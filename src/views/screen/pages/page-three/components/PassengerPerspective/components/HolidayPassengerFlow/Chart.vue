<template>
    <div ref="chart" class="holiday-flow-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildHolidayFlowOption } from '../../holidayFlow'

export default {
    name: 'HolidayFlowChart',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Object,
            required: true
        }
    },
    watch: {
        data() {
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
                this.chart.setOption(buildHolidayFlowOption(this.data), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.holiday-flow-chart {
    width: 100%;
    height: 100%;
}
</style>
