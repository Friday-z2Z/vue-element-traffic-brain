<template>
    <ScreenPanel fill class="personnel-change" title="人员变动“一件事”">
        <template #extra>
            <ScreenFilterBar>
                <el-select v-model="year" size="mini" popper-class="screen-select-dropdown" class="personnel-change__year">
                    <el-option label="2026年" value="2026" />
                    <el-option label="2025年" value="2025" />
                </el-select>
            </ScreenFilterBar>
        </template>

        <div class="personnel-change__grid">
            <div v-for="item in stats" :key="item.key" class="personnel-change__card">
                <span class="personnel-change__label">{{ item.label }}</span>
                <div :class="['personnel-change__value', `is-${item.tone}`]">
                    {{ item.value }}<em>件</em>
                </div>
            </div>
        </div>

        <ScreenModule title="变动类型构成" class="personnel-change__module">
            <div class="personnel-change__structure">
                <div class="personnel-change__donut is-rate">
                    <DonutChart
                        :data="rate.chartData"
                        :center-value="rate.value"
                        :center-label="rate.label"
                        :size="130"
                        :ring-width="12"
                        :outer-radius="100"
                    />
                </div>

                <div class="personnel-change__donut is-total">
                    <DonutChart
                        :data="typeChartData"
                        :center-value="total.value"
                        :center-label="total.label"
                        :size="144"
                        :ring-width="12"
                        :outer-radius="100"
                    />
                </div>

                <ul class="personnel-change__legend">
                    <li v-for="item in types" :key="item.name">
                        <i :style="{ backgroundColor: item.color }" />
                        <span class="personnel-change__legend-name">{{ item.name }}</span>
                        <em>{{ item.text }}</em>
                        <span class="personnel-change__legend-percent">{{ item.percent }}</span>
                    </li>
                </ul>
            </div>
        </ScreenModule>

        <ScreenModule title="办理进度" fill class="personnel-change__progress">
            <template #extra>
                <el-select v-model="typeFilter" size="mini" popper-class="screen-select-dropdown" class="personnel-change__filter">
                    <el-option label="全部类型" value="all" />
                    <el-option label="入职" value="入职" />
                    <el-option label="调岗" value="调岗" />
                    <el-option label="挂职" value="挂职" />
                </el-select>
            </template>

            <ScreenTable
                class="personnel-change__table"
                :columns="columns"
                :rows="pagedRows"
                :row-height="36"
                :header-height="36"
                :striped="false"
                show-pagination
                :total="filteredRows.length"
                :page="page"
                :page-size="pageSize"
                @update:page="page = $event"
            >
                <template #cell="{ row, column }">
                    <span v-if="column.key === 'name'" class="personnel-change__person">{{ row.name }}</span>
                    <span
                        v-else-if="column.key === 'type'"
                        :class="['personnel-change__type', `is-${row.typeTone}`]"
                    >{{ row.type }}</span>
                    <span
                        v-else-if="column.key === 'status'"
                        :class="['personnel-change__status', `is-${row.statusTone}`]"
                    >{{ row.status }}</span>
                    <span v-else>{{ row[column.key] }}</span>
                </template>
            </ScreenTable>
        </ScreenModule>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenTable, ScreenFilterBar } from '@/views/screen/components'
import DonutChart from './DonutChart'
import {
    personnelStats,
    changeTypes,
    completionRate,
    changeTotal,
    progressRows
} from './data'

export default {
    name: 'PersonnelChangePanel',
    components: { ScreenPanel, ScreenModule, ScreenTable, ScreenFilterBar, DonutChart },
    data() {
        return {
            stats: personnelStats,
            types: changeTypes,
            rate: completionRate,
            total: changeTotal,
            rows: progressRows,
            year: '2026',
            typeFilter: 'all',
            page: 1,
            pageSize: 10,
            columns: [
                { key: 'name', label: '姓名', flex: 1 },
                { key: 'type', label: '变动类型', flex: 1.2 },
                { key: 'time', label: '申请时间', flex: 1.4 },
                { key: 'status', label: '当前状态', flex: 1.2 }
            ]
        }
    },
    computed: {
        typeChartData() {
            return this.types.map(item => ({ name: item.name, value: item.value, color: item.color }))
        },
        filteredRows() {
            if (this.typeFilter === 'all') return this.rows
            return this.rows.filter(row => row.type === this.typeFilter)
        },
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.filteredRows.slice(start, start + this.pageSize)
        }
    },
    watch: {
        typeFilter() {
            this.page = 1
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
