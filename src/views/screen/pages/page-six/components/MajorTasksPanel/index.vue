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
                            <span>共 {{ overviewTotal }} 项</span>
                        </div>
                        <div class="major-tasks__dist-bar">
                            <span
                                v-for="item in timeliness"
                                :key="item.name"
                                :style="{ flexGrow: item.value || 0, backgroundColor: item.color }"
                            >{{ displayValue(item.value) }}</span>
                        </div>
                        <ul class="major-tasks__dist-legend">
                            <li v-for="item in timeliness" :key="item.name">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="major-tasks__dist-name">{{ item.name }}</span>
                                <em>{{ displayValue(item.value) }} 项</em>
                                <span class="major-tasks__dist-percent">{{ item.percent }}</span>
                            </li>
                        </ul>
                    </div>

                    <!-- 重要等级分布 -->
                    <div class="major-tasks__dist">
                        <div class="major-tasks__dist-head">
                            <strong>重要等级分布</strong>
                            <span>共 {{ overviewTotal }} 项</span>
                        </div>
                        <div class="major-tasks__dist-bar">
                            <span
                                v-for="item in importance"
                                :key="item.name"
                                :style="{ flexGrow: item.value || 0, backgroundColor: item.color }"
                            >{{ displayValue(item.value) }}</span>
                        </div>
                        <ul class="major-tasks__dist-legend">
                            <li v-for="item in importance" :key="item.name">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="major-tasks__dist-name">{{ item.name }}</span>
                                <em>{{ displayValue(item.value) }} 项</em>
                                <span class="major-tasks__dist-percent">{{ item.percent }}</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </ScreenModule>
            <ScreenModule fill title="重点工作推进周趋势">
                <div v-if="!trendError && !trendLoading && !weekTrend.weeks.length" class="major-tasks__notice">暂无周趋势数据</div>
                <MajorTrendChart
                    v-if="!trendLoading && weekTrend.weeks.length"
                    :key="trendRequest"
                    :config="weekTrend"
                    :active="active"
                />
            </ScreenModule>
        </div>

        <!-- 第二行：重点工作清单 -->
        <div class="major-tasks__row major-tasks__row--bottom">
            <ScreenModule fill title="重点工作清单">
                <template #extra>
                    <el-select v-model="levelFilter" size="mini" popper-class="screen-select-dropdown" class="major-tasks__filter">
                        <el-option label="全部等级" value="all" />
                        <el-option label="高" value="high" />
                        <el-option label="中" value="medium" />
                        <el-option label="低" value="low" />
                    </el-select>
                    <el-select v-model="statusFilter" size="mini" popper-class="screen-select-dropdown" class="major-tasks__filter">
                        <el-option label="全部状态" value="all" />
                        <el-option label="已报" value="reported" />
                        <el-option label="未报" value="unreported" />
                        <el-option label="退回" value="returned" />
                    </el-select>
                    <el-input v-model.trim="keyword" size="mini" clearable placeholder="搜索事项名称或编号" class="major-tasks__filter major-tasks__keyword" />
                </template>

                <div v-if="!listError && !listLoading && total === 0" class="major-tasks__notice">暂无符合条件的事项</div>
                <ScreenTable
                    class="major-tasks__table"
                    :columns="columns"
                    :rows="rows"
                    :row-height="32"
                    :header-height="36"
                    :striped="false"
                    :show-pagination="total !== null"
                    :total="total === null ? 0 : total"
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
import { getMajorTaskOverview, getMajorTaskTrends, getMajorTaskList } from '@/api/majorTasks'
import MajorTrendChart from './MajorTrendChart'
import { adaptOverview, adaptTrends, adaptTask, displayValue } from './adapter'

export default {
    name: 'MajorTasksPanel',
    components: { ScreenModule, ScreenTable, ScreenDatePicker, MajorTrendChart },
    props: { active: { type: Boolean, default: true }},
    data() {
        return {
            year: getCurrentYear(), levelFilter: 'all', statusFilter: 'all', keyword: '', page: 1, pageSize: 10,
            overview: adaptOverview(), weekTrend: adaptTrends(), rows: [], total: null,
            overviewError: false, trendError: false, listError: false, trendLoading: true, listLoading: true,
            overviewRequest: 0, trendRequest: 0, listRequest: 0, keywordTimer: null,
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
        structureCards() { return this.overview.cards },
        timeliness() { return this.overview.timeliness },
        importance() { return this.overview.importance },
        overviewTotal() { return displayValue(this.overview.total) }
    },
    watch: {
        year() { this.loadOverview(); this.loadTrends(); this.resetList() },
        levelFilter() { this.resetList() },
        statusFilter() { this.resetList() },
        keyword() {
            clearTimeout(this.keywordTimer)
            this.keywordTimer = setTimeout(() => this.resetList(), 250)
        },
        page() { this.loadList() }
    },
    created() { this.loadOverview(); this.loadTrends(); this.loadList() },
    beforeDestroy() {
        clearTimeout(this.keywordTimer)
        this.overviewRequest++
        this.trendRequest++
        this.listRequest++
    },
    methods: {
        displayValue,
        resetList() {
            if (this.page !== 1) this.page = 1
            else this.loadList()
        },
        async loadOverview() {
            const requestId = ++this.overviewRequest
            this.overviewError = false
            this.overview = adaptOverview()
            try {
                const result = await getMajorTaskOverview({ year: Number(this.year) })
                if (requestId === this.overviewRequest) this.overview = adaptOverview(result.data || {})
            } catch (error) {
                if (requestId === this.overviewRequest) this.overviewError = true
            }
        },
        async loadTrends() {
            const requestId = ++this.trendRequest
            this.trendError = false
            this.trendLoading = true
            this.weekTrend = adaptTrends()
            try {
                const result = await getMajorTaskTrends({ year: Number(this.year), grain: 'week' })
                if (requestId === this.trendRequest) this.weekTrend = adaptTrends(result.data || {})
            } catch (error) {
                if (requestId === this.trendRequest) this.trendError = true
            } finally {
                if (requestId === this.trendRequest) this.trendLoading = false
            }
        },
        async loadList() {
            const requestId = ++this.listRequest
            this.listError = false
            this.listLoading = true
            this.rows = []
            this.total = null
            const params = { year: Number(this.year), page: this.page, pageSize: this.pageSize }
            if (this.levelFilter !== 'all') params.level = this.levelFilter
            if (this.statusFilter !== 'all') params.reportStatus = this.statusFilter
            if (this.keyword) params.keyword = this.keyword
            try {
                const result = await getMajorTaskList(params)
                if (requestId !== this.listRequest) return
                const data = result.data || {}
                this.rows = (Array.isArray(data.list) ? data.list : []).map(adaptTask)
                this.total = data.total == null ? null : Number(data.total)
            } catch (error) {
                if (requestId === this.listRequest) this.listError = true
            } finally {
                if (requestId === this.listRequest) this.listLoading = false
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
