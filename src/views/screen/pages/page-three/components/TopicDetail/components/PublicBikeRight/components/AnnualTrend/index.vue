<template>
    <ScreenModule title="年度趋势" gap="8px" fill class="annual-trend">
        <div ref="chart" class="annual-trend__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildAnnualTrendOption } from './option'
import { getTopicPanelOverview, pickSeries } from '@/api/screen/travel-topics'

// §19 年度趋势：orders series 历年订单，横轴取 recordDate 的年份
export default {
    name: 'AnnualTrend',
    components: { ScreenModule },
    mixins: [EChartMixin],
    data() {
        return {
            labels: [],
            values: []
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
        this.fetchOrders()
    },
    methods: {
        async fetchOrders() {
            try {
                const res = await getTopicPanelOverview('publicBike', 'annual-orders', { pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                const records = pickSeries(list, 'orders')
                this.labels = records.map(item => `${String(item.recordDate || '').slice(0, 4)}年`)
                this.values = records.map(item => (item.value === null ? 0 : item.value))
                this.render()
            } catch (e) {
                // 请求失败保持空值
            }
        },
        render() {
            if (this.chart) {
                this.chart.setOption(buildAnnualTrendOption(this.labels, this.values), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
