<template>
    <div ref="wrap" class="district-stat" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { filterState } from '../../filterStore'
import { districts, getValuesByType } from './data'
import { buildOption } from './chart'

export default {
    name: 'DistrictStat',
    mixins: [EChartMixin],
    data() {
        return { districts }
    },
    computed: {
        values() {
            return getValuesByType(filterState.statType)
        }
    },
    watch: {
        values() {
            this.renderChart()
        }
    },
    mounted() {
        this.initChart(this.$refs.wrap)
        this.renderChart()
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption(buildOption(this.districts, this.values), true)
        }
    }
}
</script>

<style lang="scss" scoped>
.district-stat {
    width: 100%;
    height: 100%;
}
</style>
