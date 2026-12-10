<template>
    <ScreenModule title="年度趋势" gap="8px" fill class="annual-trend">
        <div ref="chart" class="annual-trend__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildAnnualTrendOption } from './option'

export default {
    name: 'AnnualTrend',
    components: { ScreenModule },
    mixins: [EChartMixin],
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (this.chart) {
                this.chart.setOption(buildAnnualTrendOption(), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
