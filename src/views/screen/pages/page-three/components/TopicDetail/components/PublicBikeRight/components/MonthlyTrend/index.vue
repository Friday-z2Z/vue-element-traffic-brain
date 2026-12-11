<template>
    <ScreenModule title="月度趋势" gap="8px" fill class="monthly-trend">
        <template #extra>
            <el-select
                v-model="year"
                size="mini"
                popper-class="screen-select-dropdown"
                class="monthly-trend__year"
            >
                <el-option
                    v-for="option in yearOptions"
                    :key="option.value"
                    :label="option.label"
                    :value="option.value"
                />
            </el-select>
        </template>
        <div ref="chart" class="monthly-trend__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildMonthlyTrendOption } from './option'
import { getTopicPanelOverview, pickSeries } from '@/api/screen/travel-topics'

const currentYear = String(new Date().getFullYear())

export default {
    name: 'MonthlyTrend',
    components: { ScreenModule },
    mixins: [EChartMixin],
    data() {
        return {
            year: currentYear,
            yearOptions: [
                { label: `${currentYear}年`, value: currentYear },
                { label: `${Number(currentYear) - 1}年`, value: String(Number(currentYear) - 1) },
                { label: `${Number(currentYear) - 2}年`, value: String(Number(currentYear) - 2) }
            ],
            values: []
        }
    },
    watch: {
        year() {
            this.fetchOrders()
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
        this.fetchOrders()
    },
    methods: {
        // §18 月度趋势：orders series 选定年份逐月订单，recordDate 月份对位到 1-12 月
        async fetchOrders() {
            try {
                const res = await getTopicPanelOverview('publicBike', 'monthly-orders', { year: this.year, pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                const byMonth = Array.from({ length: 12 }, () => 0)
                pickSeries(list, 'orders').forEach(item => {
                    const matched = String(item.recordDate || '').match(/^\d{4}-(\d{2})/)
                    if (matched) {
                        const index = parseInt(matched[1], 10) - 1
                        if (index >= 0 && index < 12) byMonth[index] = item.value === null ? 0 : item.value
                    }
                })
                this.values = byMonth
                this.render()
            } catch (e) {
                // 请求失败保持空值
            }
        },
        render() {
            if (this.chart) {
                this.chart.setOption(buildMonthlyTrendOption(this.values), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
