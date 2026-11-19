<template>
    <div ref="wrap" class="district-stat" />
</template>

<script>
import { filterState } from '../../filterStore'
import { districts, getValuesByType } from './data'
import { buildOption } from './chart'

export default {
    name: 'DistrictStat',
    data() {
        return {
            districts,
            chart: null
        }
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
        this.renderChart()
    },
    activated() {
        this.$nextTick(() => {
            if (this.chart) this.chart.resize()
        })
    },
    beforeDestroy() {
        if (this.$refs.wrap && this.$Erd) this.$Erd.uninstall(this.$refs.wrap)
        if (this.chart) {
            this.chart.dispose()
            this.chart = null
        }
    },
    methods: {
        renderChart() {
            const el = this.$refs.wrap
            if (!el) return
            if (!this.chart) {
                this.chart = this.$Echarts.init(el, 'purple-light')
                this.$Erd.listenTo(el, () => {
                    if (this.chart && el.offsetWidth > 0 && el.offsetHeight > 0) {
                        this.chart.resize()
                    }
                })
            }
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
