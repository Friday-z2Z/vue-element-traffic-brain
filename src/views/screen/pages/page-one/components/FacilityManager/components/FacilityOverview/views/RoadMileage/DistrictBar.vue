<template>
    <div ref="wrap" class="district-bar" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { buildOption } from '@/views/screen/pages/page-three/components/SmartTravel/components/DistrictStat/chart'

export default {
    name: 'RoadDistrictBar',
    mixins: [EChartMixin, CylinderBarMixin],
    props: {
        items: {
            type: Array,
            default: () => []
        }
    },
    watch: {
        items() {
            this.renderChart()
        }
    },
    mounted() {
        this.initBarChart(this.$refs.wrap, () => this.getOption())
    },
    methods: {
        getOption() {
            const names = this.items.map(item => item.name)
            const values = this.items.map(item => Number(item.value) || 0)
            if (!values.length) return {}
            const maxValue = Math.max(...values)
            const interval = Math.max(500, Math.ceil(maxValue / 5 / 500) * 500)
            return buildOption(names, values, { max: interval * 5, interval })
        },
        renderChart() {
            if (!this.chart || !this.items.length) return
            this.renderBarChart(this.getOption())
        }
    }
}
</script>

<style lang="scss" scoped>
.district-bar {
    width: 100%;
    height: 100%;
}
</style>
