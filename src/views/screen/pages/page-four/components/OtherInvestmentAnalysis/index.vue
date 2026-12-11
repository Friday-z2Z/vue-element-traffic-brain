<template>
    <ScreenModule hide-icon title="投资数据分析" fill class="other-investment-analysis">
        <template #extra>
            <ScreenSegmenter
                v-model="activeView"
                variant="flat"
                size="small"
                track-bg="#fff"
                track-border="1px solid #bcdaff"
                track-radius="4px"
                track-padding="2px"
                item-radius="3px"
                :options="viewOptions"
            />
        </template>
        <div class="other-investment-analysis__stats">
            <div v-for="item in stats" :key="item.label" class="other-investment-analysis__stat">
                <div class="other-investment-analysis__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="other-investment-analysis__stat-body">
                    <div class="other-investment-analysis__stat-label">{{ item.label }}</div>
                    <div class="other-investment-analysis__stat-value">
                        {{ item.value }}<span>{{ item.unit }}</span>
                    </div>
                    <div class="other-investment-analysis__stat-change">▲ {{ item.change }}</div>
                </div>
            </div>
        </div>
        <div class="other-investment-analysis__chart">
            <BarPanel
                :categories="chart.categories"
                :groups="chart.groups"
                :percent="chart.percent"
                :unit="chart.unit"
            />
        </div>
    </ScreenModule>
</template>

<script>
import { getIndustryIndicators } from '@/api/screen/industry'
import { getCurrentYear } from '@/views/screen/utils/date'
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import { clearValues } from '../../industry/present'
import BarPanel from './BarPanel'
import { COLORS, PANEL_CODE, stats as demoStats, viewOptions } from './data'

const PAGE_SIZE = 100

function numberOrNull(value) {
    if (value === null || value === undefined || value === '') return null
    const num = Number(value)
    return Number.isNaN(num) ? null : num
}

function formatCount(value) {
    const num = numberOrNull(value)
    if (num === null) return '—'
    return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

function changeText(value) {
    const num = numberOrNull(value)
    if (num === null) return '—'
    return `${num > 0 ? '+' : ''}${num.toFixed(1)}%`
}

function latestPeriod(rows) {
    const labels = rows.map(row => row.periodLabel).filter(Boolean).sort()
    return labels.length ? labels[labels.length - 1] : ''
}

export default {
    name: 'OtherInvestmentAnalysis',
    components: {
        ScreenModule,
        ScreenSegmenter,
        BarPanel
    },
    data() {
        return {
            viewOptions,
            activeView: 'month',
            rows: [],
            fetchToken: 0
        }
    },
    computed: {
        currentView() {
            return viewOptions.find(item => item.value === this.activeView) || viewOptions[0]
        },
        stats() {
            const cleared = clearValues(demoStats)
            if (!this.rows.length) return cleared
            const period = latestPeriod(this.rows)
            const latest = this.rows.filter(row => !period || row.periodLabel === period)
            return cleared.map(item => {
                const named = latest.find(row => {
                    const blob = `${row.dimensionName || ''}${row.metricName || ''}`
                    return blob.indexOf(item.label) !== -1
                })
                if (item.label !== '投资额' && !named) return item
                const source = named ? [named] : latest
                let amount = null
                source.forEach(row => {
                    const num = numberOrNull(row.value)
                    if (num === null) return
                    amount = amount === null ? num : amount + num
                })
                const sample = source[0] || {}
                return {
                    ...item,
                    value: formatCount(named ? named.value : amount),
                    unit: sample.valueUnit || item.unit,
                    change: changeText(sample.yearOnYear)
                }
            })
        },
        chart() {
            const view = this.currentView
            const categories = []
            this.rows.forEach(row => {
                const label = row.periodLabel || ''
                if (label && categories.indexOf(label) === -1) categories.push(label)
            })
            categories.sort()
            const names = []
            this.rows.forEach(row => {
                const name = row.dimensionName || view.seriesName
                if (names.indexOf(name) === -1) names.push(name)
            })
            const groups = names.map((name, index) => ({
                name,
                color: COLORS[index % COLORS.length],
                data: categories.map(category => {
                    const hit = this.rows.find(row => {
                        return (row.periodLabel || '') === category && (row.dimensionName || view.seriesName) === name
                    })
                    const value = hit ? numberOrNull(hit[view.field]) : null
                    return value === null ? 0 : value
                })
            }))
            return {
                categories,
                groups,
                percent: view.percent,
                unit: view.percent ? '%' : ((this.rows[0] && this.rows[0].valueUnit) || '')
            }
        }
    },
    watch: {
        activeView() {
            this.loadView()
        }
    },
    created() {
        this.loadView()
    },
    methods: {
        loadView() {
            const token = ++this.fetchToken
            const view = this.currentView
            const params = {
                scene: 'industry',
                panelCode: PANEL_CODE,
                timeGrain: view.timeGrain,
                aggregationKind: view.aggregationKind
            }
            if (view.withYear) params.year = Number(getCurrentYear())
            this.fetchRows(params).then(rows => {
                if (token !== this.fetchToken) return
                this.rows = rows
            }).catch(() => {
                if (token !== this.fetchToken) return
                this.rows = []
            })
        },
        async fetchRows(params) {
            const rows = []
            let page = 1
            let total = 0
            do {
                const res = await getIndustryIndicators({ ...params, page, pageSize: PAGE_SIZE })
                const data = (res && res.data) || {}
                const list = Array.isArray(data.list) ? data.list : []
                total = Number(data.total || 0)
                rows.push(...list)
                if (!list.length) break
                page += 1
            } while (rows.length < total && page <= 8)
            return rows
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
