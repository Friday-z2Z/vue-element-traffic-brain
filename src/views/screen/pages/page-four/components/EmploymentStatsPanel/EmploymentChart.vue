<template>
    <div ref="chart" class="employment-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildOption } from './chart'

export default {
    name: 'EmploymentChart',
    mixins: [EChartMixin],
    props: {
        // 接口数据：{ categories, current, previous }
        data: {
            type: Object,
            default: null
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
            if (this.chart) this.chart.setOption(buildOption(this.data || {}), true)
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
