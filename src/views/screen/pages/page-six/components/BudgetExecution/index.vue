<template>
    <ScreenPanel fill class="budget-execution" title="预算执行">
        <template #extra>
            <ScreenFilterBar>
                <ScreenDatePicker v-model="period" type="month" :clearable="false" :editable="false" class="budget-execution__period" />
            </ScreenFilterBar>
        </template>

        <div class="budget-execution__body">
            <div class="budget-execution__stats">
                <div v-for="item in stats" :key="item.key" class="budget-execution__stat">
                    <div class="budget-execution__stat-value">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                    <div class="budget-execution__stat-label">{{ item.label }}</div>
                    <span class="budget-execution__stat-chip">{{ item.chip }}</span>
                </div>
            </div>

            <ScreenModule title="预算执行" class="budget-execution__module">
                <div class="budget-execution__chart-head">
                    <i class="budget-execution__legend-dot" />预算执行率
                </div>
                <BudgetChart class="budget-execution__chart" :config="chartConfig" />
            </ScreenModule>

            <ScreenModule title="执行进度排名" fill>
                <div class="budget-execution__table">
                    <div class="budget-execution__table-head">
                        <span>#</span>
                        <span>预算项目</span>
                        <span>责任处室</span>
                        <span>执行率 ▼</span>
                        <span>预警</span>
                    </div>
                    <div class="budget-execution__table-body">
                        <div v-for="row in rows" :key="row.no" class="budget-execution__table-row">
                            <span :class="['budget-execution__no', `no-${row.no}`]">{{ row.no }}</span>
                            <span class="budget-execution__project" :title="row.project">{{ row.project }}</span>
                            <span class="budget-execution__dept" :title="row.dept">{{ row.dept }}</span>
                            <span :class="['budget-execution__rate', `is-${row.tone}`]">{{ row.rate }}</span>
                            <span :class="['budget-execution__warning', `is-${row.tone}`]">{{ row.warning }}</span>
                        </div>
                    </div>
                </div>
            </ScreenModule>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import { getCurrentMonth } from '@/views/screen/utils/date'
import BudgetChart from './BudgetChart'
import { budgetOverview, budgetProjects } from '@/api/workStyle'

const emptyStats = () => [
    { key: 'budget', value: '-', unit: '万元', label: '本年预算', chip: '预算项目 -' },
    { key: 'spent', value: '-', unit: '万元', label: '累计支出', chip: '整体执行率 -' },
    { key: 'warning', value: '-', unit: '个', label: '进度预警数', chip: '滞后 - · 正常 -' }
]

export default {
    name: 'BudgetExecution',
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker, BudgetChart },
    data() {
        return {
            period: getCurrentMonth(),
            stats: emptyStats(),
            chartConfig: { names: [], values: [], warningStart: 0 },
            rows: [],
            requestId: 0
        }
    },
    watch: { period: { immediate: true, handler() { this.loadData() } }},
    methods: {
        async loadData() {
            const id = ++this.requestId
            this.stats = emptyStats()
            this.rows = []
            this.chartConfig = { names: [], values: [], warnings: [] }
            try {
                const params = { year: Number(this.period.slice(0, 4)), month: this.period }
                const overview = await budgetOverview(params)
                const result = await budgetProjects({ ...params, page: 1, pageSize: 100, dataVersion: overview.meta && overview.meta.dataVersion })
                if (id !== this.requestId) return
                const o = overview.data.overview || {}
                const number = v => v == null ? '-' : Number(v).toLocaleString('zh-CN', { maximumFractionDigits: 2 })
                this.stats = [
                    { key: 'budget', value: o.annualBudget == null ? '-' : number(o.annualBudget / 10000), unit: '万元', label: '本年预算', chip: `预算项目 ${number(o.total)} 个` },
                    { key: 'spent', value: o.cumulativeExpense == null ? '-' : number(o.cumulativeExpense / 10000), unit: '万元', label: '累计支出', chip: `整体执行率 ${number(o.executionRate)}%` },
                    { key: 'warning', value: number(o.warningCount), unit: '个', label: '进度预警数', chip: `滞后 ${number(o.warningCount)} · 正常 ${number(o.normalCount)}` }
                ]
                const list = (result.data.list || []).map(x => ({ ...x, executionRate: x.annualBudget != null && Number(x.annualBudget) > 0 && x.cumulativeExpense != null ? Number(x.cumulativeExpense) / Number(x.annualBudget) * 100 : null })).sort((a, b) => (b.executionRate == null ? -1 : b.executionRate) - (a.executionRate == null ? -1 : a.executionRate))
                this.rows = list.map((x, i) => ({ no: i + 1, project: x.name || '-', dept: x.orgName || '-', rate: x.executionRate == null ? '-' : `${x.executionRate.toFixed(2)}%`, warning: x.status === 'warning' ? '滞后' : x.status === 'normal' ? '正常' : '-', tone: x.status === 'warning' ? 'late' : 'normal' }))
                this.chartConfig = { names: list.map(x => x.name || '-'), values: list.map(x => x.executionRate == null ? null : Number(x.executionRate.toFixed(2))), warnings: list.map(x => x.status === 'warning') }
            } catch (e) { if (id === this.requestId) { this.stats = emptyStats(); this.rows = []; this.chartConfig = { names: [], values: [], warnings: [] } } }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
