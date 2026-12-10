<template>
    <ScreenModule title="订单趋势" gap="8px" class="order-trend">
        <div ref="chart" class="order-trend__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildOrderTrendOption } from './option'

export default {
    name: 'OrderTrend',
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
                this.chart.setOption(buildOrderTrendOption(this.activeType), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
