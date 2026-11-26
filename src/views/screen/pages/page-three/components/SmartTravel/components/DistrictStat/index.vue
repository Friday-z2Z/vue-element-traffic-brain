<template>
    <div ref="wrap" class="district-stat" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { filterState } from '../../filterStore'
import { districts, getValuesByType } from './data'
import { buildOption } from './chart'

export default {
    name: 'DistrictStat',
    mixins: [EChartMixin, CylinderBarMixin],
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
        this.initBarChart(this.$refs.wrap, () => this.getOption())
    },
    methods: {
        getOption() {
            return buildOption(this.districts, this.values)
        },
        renderChart() {
            if (!this.chart) return
            this.renderBarChart(this.getOption())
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
