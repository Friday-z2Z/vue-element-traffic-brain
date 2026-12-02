<template>
    <div class="major-tasks">
        <div class="major-tasks__toolbar">
            <ScreenDatePicker
                v-model="year"
                type="year"
                :clearable="false"
                :editable="false"
                class="major-tasks__year"
            />
        </div>

        <!-- 第一行：事项结构 / 重点工作推进周趋势（宽度 4:6） -->
        <div class="major-tasks__row major-tasks__row--top">
            <ScreenModule fill title="事项结构">
                <div class="major-tasks__structure">
                    <!-- 三张概览卡片 -->
                    <div class="major-tasks__structure-cards">
                        <div v-for="item in structureCards" :key="item.key" class="major-tasks__structure-card">
                            <span class="major-tasks__structure-icon">
                                <img v-if="item.icon" :src="item.icon" alt="">
                            </span>
                            <div class="major-tasks__structure-info">
                                <span class="major-tasks__structure-label">{{ item.label }}</span>
                                <div :class="['major-tasks__structure-value', `is-${item.tone}`]">
                                    {{ item.value }}<em>项</em>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 解决时效分布 -->
                    <div class="major-tasks__dist">
                        <div class="major-tasks__dist-head">
                            <strong>解决时效分布</strong>
                            <span>共 {{ timelinessTotal }} 项</span>
                        </div>
                        <div class="major-tasks__dist-bar">
                            <span
                                v-for="item in timeliness"
                                :key="item.name"
                                :style="{ flexGrow: item.value, backgroundColor: item.color }"
                            >{{ item.value }}</span>
                        </div>
                        <ul class="major-tasks__dist-legend">
                            <li v-for="item in timeliness" :key="item.name">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="major-tasks__dist-name">{{ item.name }}</span>
                                <em>{{ item.value }} 项</em>
                                <span class="major-tasks__dist-percent">{{ item.percent }}</span>
                            </li>
                        </ul>
                    </div>

                    <!-- 重要等级分布 -->
                    <div class="major-tasks__dist">
                        <div class="major-tasks__dist-head">
                            <strong>重要等级分布</strong>
                            <span>共 {{ importanceTotal }} 项</span>
                        </div>
                        <div class="major-tasks__dist-bar">
                            <span
                                v-for="item in importance"
                                :key="item.name"
                                :style="{ flexGrow: item.value, backgroundColor: item.color }"
                            >{{ item.value }}</span>
                        </div>
                        <ul class="major-tasks__dist-legend">
                            <li v-for="item in importance" :key="item.name">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="major-tasks__dist-name">{{ item.name }}</span>
                                <em>{{ item.value }} 项</em>
                                <span class="major-tasks__dist-percent">{{ item.percent }}</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </ScreenModule>
            <ScreenModule fill title="重点工作推进周趋势">
                <MajorTrendChart :config="weekTrend" :active="active" />
            </ScreenModule>
        </div>

        <!-- 第二行：重点工作清单 -->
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
</template>

<script>
import { ScreenModule, ScreenTable, ScreenDatePicker } from '@/views/screen/components'
import { getCurrentYear } from '@/views/screen/utils/date'
import MajorTrendChart from './MajorTrendChart'
import { getMajorTaskData } from './data'

export default {
    name: 'MajorTasksPanel',
    components: { ScreenModule, ScreenTable, ScreenDatePicker, MajorTrendChart },
    props: {
        // 所在页签是否处于显示状态：page-six 会预挂载其它页签，
        // 隐藏期间先不画图，切过来时再画，入场动画才看得到
        active: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            year: getCurrentYear(),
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
        currentData() {
            return getMajorTaskData(this.year)
        },
        weekTrend() {
            return this.currentData.weekTrend
        },
        structureCards() {
            return this.currentData.structureCards
        },
        timeliness() {
            return this.currentData.timeliness
        },
        importance() {
            return this.currentData.importance
        },
        rows() {
            return this.currentData.rows
        },
        timelinessTotal() {
            return this.timeliness.reduce((sum, item) => sum + item.value, 0)
        },
        importanceTotal() {
            return this.importance.reduce((sum, item) => sum + item.value, 0)
        },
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
        year() {
            this.page = 1
        },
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
