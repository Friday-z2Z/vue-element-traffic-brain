<template>
    <div class="major-tasks">
        <div class="major-tasks__cards">
            <ScreenModule
                v-for="item in tasks"
                :key="item.key"
                headless
                class="major-tasks__item"
            >
                <div class="major-tasks__card-row">
                    <div class="major-tasks__icon">
                        <img :src="item.icon" :alt="item.label">
                    </div>
                    <div class="major-tasks__info">
                        <span class="major-tasks__label">{{ item.label }}</span>
                        <div class="major-tasks__value">{{ item.value }}<em>{{ item.unit }}</em></div>
                    </div>
                    <span :class="['major-tasks__note', `is-${item.noteTone}`]">{{ item.note }}</span>
                </div>
            </ScreenModule>
        </div>

        <div class="major-tasks__main">
            <div class="major-tasks__left">
                <div class="major-tasks__row major-tasks__row--top">
                    <ScreenModule fill title="解决时效分布">
                        <div class="major-tasks__timeliness">
                            <div class="major-tasks__timeliness-chart">
                                <Pie3DChart
                                    :data="timeliness"
                                    :distance="130"
                                    :inner-radius="0.7"
                                    unit=""
                                />
                                <div class="major-tasks__timeliness-center">
                                    <strong>9</strong>
                                    <span>事项</span>
                                </div>
                            </div>
                            <ul class="major-tasks__timeliness-legend">
                                <li v-for="item in timeliness" :key="item.name">
                                    <i :style="{ backgroundColor: item.color }" />
                                    <span class="major-tasks__timeliness-name">{{ item.name }}</span>
                                    <em>{{ item.text }}</em>
                                    <span class="major-tasks__timeliness-percent">{{ item.percent }}</span>
                                </li>
                            </ul>
                        </div>
                    </ScreenModule>
                    <ScreenModule fill title="重要等级分布">
                        <div class="major-tasks__timeliness">
                            <div class="major-tasks__timeliness-chart">
                                <Pie3DChart
                                    :data="importance"
                                    :distance="130"
                                    :inner-radius="0.7"
                                    unit=""
                                />
                                <div class="major-tasks__timeliness-center">
                                    <strong>9</strong>
                                    <span>事项</span>
                                </div>
                            </div>
                            <ul class="major-tasks__timeliness-legend">
                                <li v-for="item in importance" :key="item.name">
                                    <i :style="{ backgroundColor: item.color }" />
                                    <span class="major-tasks__timeliness-name">{{ item.name }}</span>
                                    <em>{{ item.text }}</em>
                                    <span class="major-tasks__timeliness-percent">{{ item.percent }}</span>
                                </li>
                            </ul>
                        </div>
                    </ScreenModule>
                    <ScreenModule fill title="趋势图">
                        <MajorTrendChart class="major-tasks__trend" :config="weekTrend" />
                    </ScreenModule>
                </div>

                <div class="major-tasks__row major-tasks__row--bottom">
                    <ScreenModule fill title="重点工作清单">
                        <template #extra>
                            <el-select v-model="levelFilter" size="mini" popper-class="screen-select-dropdown" class="major-tasks__filter">
                                <el-option label="全部等级" value="all" />
                                <el-option label="高" value="高" />
                            </el-select>
                            <el-select v-model="statusFilter" size="mini" popper-class="screen-select-dropdown" class="major-tasks__filter">
                                <el-option label="全部状态" value="all" />
                                <el-option label="已报" value="已报" />
                                <el-option label="未报" value="未报" />
                                <el-option label="退回" value="退回" />
                            </el-select>
                        </template>

                        <ScreenTable
                            class="major-tasks__table"
                            :columns="columns"
                            :rows="pagedRows"
                            :row-height="32"
                            :header-height="36"
                            :striped="false"
                            show-pagination
                            :total="filteredRows.length"
                            :page="page"
                            :page-size="pageSize"
                            @update:page="page = $event"
                        >
                            <template #cell="{ row, column }">
                                <span v-if="column.key === 'no'" class="major-tasks__cell-no">{{ row.no }}</span>
                                <span v-else-if="column.key === 'name'" class="major-tasks__cell-name">{{ row.name }}</span>
                                <span v-else-if="column.key === 'period'" class="major-tasks__cell-period">
                                    {{ row.period }}<em>{{ row.deadline }}</em>
                                </span>
                                <span v-else-if="column.key === 'level'" class="major-tasks__cell-level">{{ row.level }}</span>
                                <span v-else-if="column.key === 'reporter'" class="major-tasks__cell-reporter">{{ row.reporter }}</span>
                                <span
                                    v-else-if="column.key === 'status'"
                                    :class="['major-tasks__status', `is-${row.statusTone}`]"
                                >{{ row.status }}</span>
                                <span v-else>{{ row[column.key] }}</span>
                            </template>
                        </ScreenTable>
                    </ScreenModule>
                </div>
            </div>

            <ScreenModule fill title="本周流转进度">
                <div class="major-tasks__weekly">
                    <el-scrollbar class="major-tasks__weekly-scroll">
                        <div class="major-tasks__weekly-list">
                            <div v-for="item in weekly" :key="item.key" class="major-tasks__weekly-card">
                                <i class="major-tasks__weekly-dot" />
                                <span class="major-tasks__weekly-label">{{ item.label }}</span>
                                <span class="major-tasks__weekly-pill">{{ item.value }}项</span>
                                <span class="major-tasks__weekly-percent">{{ item.percent }}</span>
                            </div>
                        </div>
                    </el-scrollbar>

                    <div class="major-tasks__weekly-footer">
                        <p>
                            <span>退回重报 <strong>{{ weeklyFooter.returned }}项</strong></span>
                            <span>未提交 <strong>{{ weeklyFooter.unsubmitted }}项</strong></span>
                            <span>已通过 含汇总与领导意见</span>
                        </p>
                        <p class="major-tasks__weekly-deadline">截止 每周四 18:00</p>
                    </div>
                </div>
            </ScreenModule>
        </div>
    </div>
</template>

<script>
import { ScreenModule, ScreenTable } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import MajorTrendChart from './MajorTrendChart'
import {
    majorTasks,
    timelinessData,
    importanceData,
    weekTrend,
    keyTaskRows,
    weeklyFlow,
    weeklyFooter
} from './data'

export default {
    name: 'MajorTasksPanel',
    components: { ScreenModule, ScreenTable, Pie3DChart, MajorTrendChart },
    data() {
        return {
            tasks: majorTasks,
            timeliness: timelinessData,
            importance: importanceData,
            weekTrend,
            weekly: weeklyFlow,
            weeklyFooter,
            rows: keyTaskRows,
            levelFilter: 'all',
            statusFilter: 'all',
            page: 1,
            pageSize: 10,
            columns: [
                { key: 'no', label: '编号', flex: 0.9 },
                { key: 'name', label: '事项名称', flex: 1.9 },
                { key: 'source', label: '事项来源', flex: 0.9 },
                { key: 'leader', label: '牵头领导', flex: 0.7 },
                { key: 'dept', label: '牵头部门', flex: 0.9 },
                { key: 'coop', label: '配合部门', flex: 1.4 },
                { key: 'period', label: '解决时效', flex: 1.2 },
                { key: 'level', label: '等级', flex: 0.45 },
                { key: 'reporter', label: '填报人', flex: 0.6 },
                { key: 'status', label: '状态', flex: 0.55 }
            ]
        }
    },
    computed: {
        filteredRows() {
            return this.rows.filter(row => {
                const levelMatched = this.levelFilter === 'all' || row.level === this.levelFilter
                const statusMatched = this.statusFilter === 'all' || row.status === this.statusFilter
                return levelMatched && statusMatched
            })
        },
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.filteredRows.slice(start, start + this.pageSize)
        }
    },
    watch: {
        levelFilter() {
            this.page = 1
        },
        statusFilter() {
            this.page = 1
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
