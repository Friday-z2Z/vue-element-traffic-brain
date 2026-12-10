<template>
    <ScreenModule title="骑行里程" gap="8px" class="mileage-trend">
        <div ref="chart" class="mileage-trend__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildMileageTrendOption } from './option'

export default {
    name: 'MileageTrend',
    components: { ScreenModule },
    mixins: [EChartMixin],
    props: {
        activeType: { type: String, default: 'total' }
    },
    watch: {
        activeType() {
            this.render()
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (this.chart) {
                this.chart.setOption(buildMileageTrendOption(this.activeType), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
