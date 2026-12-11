<template>
    <div class="quality-content">
        <div class="quality-content__stats">
            <div v-for="stat in stats" :key="stat.key" class="quality-content__stat">
                <span class="quality-content__stat-label">{{ stat.label }}</span>
                <span class="quality-content__stat-value">{{ stat.value == null ? '-' : formatNumber(stat.value) }}<em v-if="stat.value != null">{{ stat.unit }}</em></span>
            </div>
        </div>

        <div class="quality-content__chart">
            <div class="quality-content__chart-title">试验检测直报（按月）</div>
            <QualityChart :report="report" />
        </div>

        <div class="quality-content__inspects">
            <div v-for="item in inspections" :key="item.key" class="quality-content__inspect">
                <span class="quality-content__inspect-label">{{ item.label }}</span>
                <span class="quality-content__inspect-value">{{ item.value == null ? '-' : formatNumber(item.value) }}<em v-if="item.value != null">{{ item.unit }}</em></span>
            </div>
        </div>
    </div>
</template>

<script>
import QualityChart from './QualityChart'
import { stats, inspections, report } from './quality'
import { loadQualityOverview } from './overviewStore'
import { formatNumber } from '@/views/screen/utils/format'

// tests.distribution.role 的分组值与底部自检项的映射关系
const ROLE_METRICS = {
    self: 'contractor',
    supervise: 'supervisor',
    owner: 'owner'
}

const toNumber = value => Number(value) || 0

const pickTotal = section => section?.dataState === 'AVAILABLE' ? section?.overview?.total ?? null : null

// trend.dimension 可能是 2026-01 / 01 / 1月，统一转成「1月」
const formatMonth = dimension => {
    const value = String(dimension ?? '')
    if (!value) return ''
    if (/^\d+$/.test(value)) return `${Number(value)}月`
    if (value.includes('-')) return `${Number(value.split('-').pop())}月`
    return value
}

export default {
    name: 'QualityContent',
    components: { QualityChart },
    data() {
        return {
            stats,
            inspections,
            report
        }
    },
    mounted() {
        this.fetchOverview()
    },
    methods: {
        formatNumber,
        fetchOverview() {
            return loadQualityOverview()
                .then(data => this.applyOverview(data))
                .catch(() => {})
        },
        applyOverview(data) {
            const tests = data?.tests || {}
            const trend = Array.isArray(tests.trend) ? tests.trend : []
            const overview = tests.overview || {}
            const roleRows = tests.distribution?.role || []

            this.stats = stats.map(item => {
                if (item.key === 'invest') return { ...item, value: data?.monthlyPunches?.overview?.projectCount ?? null }
                if (item.key === 'checkin') return { ...item, value: data?.monthlyPunches?.overview?.total ?? null }
                if (item.key === 'warning') return { ...item, value: pickTotal(data?.warnings) }
                return item
            })

            this.inspections = inspections.map(item => {
                const code = ROLE_METRICS[item.key]
                const row = roleRows.find(row => row?.dimension === code)
                return { ...item, value: tests.dataState === 'AVAILABLE' ? toNumber(row?.total) : null }
            })

            this.report = {
                months: trend.map(item => formatMonth(item?.dimension)),
                values: trend.map(item => toNumber(item?.total)),
                rate: overview.total ? Math.round(toNumber(overview.passedCount) / toNumber(overview.total) * 100) : null
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
