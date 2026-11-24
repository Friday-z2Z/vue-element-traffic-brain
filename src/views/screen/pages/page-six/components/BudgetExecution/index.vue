<template>
    <ScreenPanel fill class="budget-execution" title="预算执行">
        <template #extra>
            <ScreenFilterBar>
                <el-select v-model="period" size="mini" popper-class="screen-select-dropdown" class="budget-execution__period">
                    <el-option label="2026年7月" value="2026-07" />
                    <el-option label="2026年6月" value="2026-06" />
                </el-select>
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
                        <span>操作</span>
                    </div>
                    <div class="budget-execution__table-body">
                        <div v-for="row in rows" :key="row.no" class="budget-execution__table-row">
                            <span :class="['budget-execution__no', `no-${row.no}`]">{{ row.no }}</span>
                            <span class="budget-execution__project" :title="row.project">{{ row.project }}</span>
                            <span class="budget-execution__dept" :title="row.dept">{{ row.dept }}</span>
                            <span :class="['budget-execution__rate', `is-${row.tone}`]">{{ row.rate }}</span>
                            <span :class="['budget-execution__warning', `is-${row.tone}`]">{{ row.warning }}</span>
                            <span class="budget-execution__action">
                                <button v-if="row.tone === 'late'" type="button">发送提醒</button>
                                <i v-else>—</i>
                            </span>
                        </div>
                    </div>
                </div>
            </ScreenModule>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar } from '@/views/screen/components'
import BudgetChart from './BudgetChart'
import { budgetStats, budgetChart, rankingRows } from './data'

export default {
    name: 'BudgetExecution',
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, BudgetChart },
    data() {
        return {
            period: '2026-07',
            stats: budgetStats,
            chartConfig: budgetChart,
            rows: rankingRows
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
