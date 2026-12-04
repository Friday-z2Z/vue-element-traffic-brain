<template>
    <div ref="chart" class="coding-trend-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildOption } from './chart'

export default {
    name: 'CodingTrendChart',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Object,
            required: true
        }
    },
    watch: {
        data: 'render'
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, this.render)
    },
    methods: {
        render() {
            if (this.chart) this.chart.setOption(buildOption(this.data), true)
        }
    }
}
</script>

<style lang="scss" scoped>
.coding-trend-chart {
    width: 100%;
    height: 100%;
}
</style>
