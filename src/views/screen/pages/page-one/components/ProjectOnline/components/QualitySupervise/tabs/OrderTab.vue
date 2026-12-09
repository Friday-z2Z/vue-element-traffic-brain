<template>
    <div class="quality-supervise__body">
        <!-- 工单汇总 -->
        <div class="quality-supervise__report">
            <div v-for="item in orderSummary" :key="item.key" class="quality-supervise__report-item">
                <span class="quality-supervise__report-label">{{ item.label }}</span>
                <span class="quality-supervise__report-value">{{ item.value }}<em>单</em></span>
            </div>
        </div>

        <!-- 线索类型分布 -->
        <div class="quality-supervise__card-block">
            <div class="quality-supervise__card-head">
                <span class="quality-supervise__card-title">
                    <i class="quality-supervise__diamond is-sm" />线索类型分布
                </span>
                <span class="quality-supervise__card-note is-chip">本年度累计</span>
            </div>
            <div class="quality-supervise__clues">
                <div v-for="item in clueTypes" :key="item.key" class="quality-supervise__clue">
                    <span class="quality-supervise__clue-value">{{ item.value }}<em>单</em></span>
                    <span class="quality-supervise__clue-label">{{ item.label }}</span>
                </div>
            </div>
        </div>

        <!-- 工单列表 -->
        <div class="quality-supervise__list">
            <div v-for="item in qualityOrders" :key="item.id" class="quality-supervise__order">
                <div class="quality-supervise__order-head">
                    <span class="quality-supervise__order-code">{{ item.code }}</span>
                    <span
                        class="quality-supervise__order-status"
                        :class="item.status === '已整改' ? 'is-done' : 'is-pending'"
                    >
                        <i v-if="item.status === '已整改'" />{{ item.status }}
                    </span>
                </div>
                <div class="quality-supervise__order-title" :title="item.project">{{ item.project }}</div>
                <div class="quality-supervise__order-meta">
                    <template v-if="item.type">线索类型: {{ item.type }}</template>
                    <template v-if="item.date">{{ item.type ? '&emsp;' : '' }}发起: {{ item.date }}</template>
                    <template v-if="item.unit">{{ item.type || item.date ? '&emsp;' : '' }}处置单位: {{ item.unit }}</template>
                </div>
            </div>
            <div v-if="!qualityOrders.length" class="quality-supervise__empty">暂无质量工单</div>
        </div>
    </div>
</template>

<script>
import { orderSummary, clueTypes } from '../quality-supervise'
import { getOrdersSummary, getOrdersList } from '@/api/link/quality'
import { getCurrentYear } from '@/views/screen/utils/date'

// 工单状态映射：pending / rectifying / closed
const STATUS_TEXT = {
    pending: '待处理',
    rectifying: '整改中',
    closed: '已整改'
}

// 线索类型映射：checkin / iot / inspection / subcontract
const TYPE_TEXT = {
    checkin: '电子打卡',
    iot: '物联预警',
    inspection: '监督检查',
    subcontract: '分包管理'
}

export default {
    name: 'OrderTab',
    data() {
        return {
            orderSummary: orderSummary.map(item => ({ ...item })),
            clueTypes: clueTypes.map(item => ({ ...item })),
            // 工单列表，来自 /v1/link/quality/orders
            qualityOrders: []
        }
    },
    mounted() {
        this.fetchSummary()
        this.fetchOrders()
    },
    methods: {
        fetchSummary() {
            const year = Number(getCurrentYear()) || undefined
            return Promise.all([
                // 全量汇总：工单总数 / 已整改 / 整改中
                getOrdersSummary().catch(() => null),
                // 年度汇总：本年新增、线索类型分布
                year ? getOrdersSummary({ year }).catch(() => null) : Promise.resolve(null)
            ]).then(([allData, yearData]) => {
                this.applySummary(allData?.data || {}, yearData?.data || {})
            })
        },
        applySummary(allData, yearData) {
            const allOverview = allData?.overview || {}
            const yearOverview = yearData?.overview || {}
            this.orderSummary = [
                { key: 'total', label: '工单总数', value: Number(allOverview.total) || 0 },
                { key: 'done', label: '已整改', value: Number(allOverview.closedCount) || 0 },
                { key: 'pending', label: '整改中', value: Number(allOverview.rectifyingCount) || 0 },
                { key: 'new', label: '2026年新增', value: Number(yearOverview.total) || 0 }
            ]
            // 线索类型分布取年度总览 distribution.type，分组记录含与 overview 同名的 total 指标
            const typeDist = yearData?.distribution?.type || []
            const totalByType = {}
            typeDist.forEach(item => {
                if (item?.dimension) totalByType[item.dimension] = Number(item.total) || 0
            })
            this.clueTypes = this.clueTypes.map(item => ({
                ...item,
                value: totalByType[item.key] || 0
            }))
        },
        fetchOrders() {
            const params = {
                page: 1,
                pageSize: 100
            }
            return getOrdersList(params)
                .then(res => {
                    const data = res?.data || {}
                    this.qualityOrders = (data.list || []).map(item => this.mapOrder(item))
                })
                .catch(() => {
                    this.qualityOrders = []
                })
        },
        mapOrder(item) {
            return {
                id: item?.id,
                code: item?.recordCode || '',
                status: STATUS_TEXT[item?.status] || '',
                // 项目名称接口契约未返回，优先读扩展字段，否则退回记录名称
                project: item?.projectName || item?.sectionName || item?.name || '',
                type: TYPE_TEXT[item?.type] || item?.clueType || '',
                date: this.formatDate(item?.initiatedAt, item?.recordDate),
                // 处置单位契约未明确返回，优先读扩展字段，否则退回发起单位
                unit: item?.handlingUnit || item?.issuerUnit || ''
            }
        },
        // 时间戳（秒或毫秒）转 YYYY-MM-DD，非时间戳则取前 10 位日期
        formatDate(value, fallback) {
            if (value === null || value === undefined || value === '') return fallback || ''
            const ts = Number(value)
            if (!Number.isNaN(ts) && ts > 0 && String(value).trim() !== '') {
                const ms = ts < 1e12 ? ts * 1000 : ts
                const d = new Date(ms)
                if (!Number.isNaN(d.getTime())) {
                    const month = String(d.getMonth() + 1).padStart(2, '0')
                    const day = String(d.getDate()).padStart(2, '0')
                    return `${d.getFullYear()}-${month}-${day}`
                }
            }
            return String(value).slice(0, 10)
        }
    }
}
</script>
