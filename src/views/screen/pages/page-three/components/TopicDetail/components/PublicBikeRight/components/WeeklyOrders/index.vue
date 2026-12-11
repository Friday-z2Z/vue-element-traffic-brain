<template>
    <ScreenModule title="周订单量趋势" gap="8px" fill class="weekly-orders">
        <EnterpriseCylinderBar
            class="weekly-orders__chart"
            :names="weeks"
            :series="series"
            :max="axis.max"
            :interval="axis.step"
            :show-legend="false"
            :show-label="true"
        />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import { getTopicPanelOverview, pickSeries } from '@/api/screen/travel-topics'

// §17 周订单量趋势：orders series 近八周订单（recordDate 为各周业务日期），
// 横轴取 recordDate 的 MM.DD；接口失败时图表置空
export default {
    name: 'WeeklyOrders',
    components: { ScreenModule, EnterpriseCylinderBar },
    data() {
        return {
            weeks: [],
            values: []
        }
    },
    computed: {
        series() {
            return [{
                name: '周订单量',
                color: '#2D7CFF',
                topColor: '#4a9bff',
                data: this.values
            }]
        },
        // 纵轴按数据自适应：4 等分向上取整
        axis() {
            const step = Math.max(Math.ceil(Math.max(...this.values, 0) / 4), 1)
            return { step, max: step * 4 }
        }
    },
    mounted() {
        this.fetchOrders()
    },
    methods: {
        async fetchOrders() {
            try {
                const res = await getTopicPanelOverview('publicBike', 'weekly-orders', { pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                const records = pickSeries(list, 'orders')
                this.weeks = records.map(item => this.formatWeekLabel(item.recordDate))
                this.values = records.map(item => (item.value === null ? 0 : item.value))
            } catch (e) {
                // 请求失败保持空值
            }
        },
        // recordDate（YYYY-MM-DD）→ MM.DD
        formatWeekLabel(recordDate) {
            const text = String(recordDate || '')
            const matched = text.match(/^\d{4}-(\d{2})-(\d{2})/)
            return matched ? `${matched[1]}.${matched[2]}` : text
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
