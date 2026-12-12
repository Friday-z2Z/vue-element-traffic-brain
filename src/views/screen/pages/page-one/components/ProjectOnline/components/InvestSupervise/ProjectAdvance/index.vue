<template>
    <div class="project-advance">
        <!-- 类别分段：默认选中续建项目 -->
        <div class="project-advance__categories">
            <button
                v-for="item in categories"
                :key="item.value"
                type="button"
                class="project-advance__category"
                :class="{ 'is-active': category === item.value }"
                @click="handleCategory(item.value)"
            >
                <span>{{ item.label }}</span>
                <strong>{{ missText(item.count) }}</strong>
            </button>
        </div>

        <!-- 所在地 / 行业 / 项目名称搜索 -->
        <div class="project-advance__filters">
            <el-select
                v-model="region"
                popper-class="screen-select-dropdown"
                class="project-advance__region"
            >
                <el-option v-for="item in regionOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-select
                v-model="industry"
                popper-class="screen-select-dropdown"
                class="project-advance__industry"
            >
                <el-option v-for="item in industryOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-input
                v-model="keyword"
                class="project-advance__search"
                placeholder="输入项目名称进行搜索"
                prefix-icon="el-icon-search"
                clearable
            />
        </div>

        <!-- 促开工转在建：顶部汇总统计（固定在筛选行下方，不随列表滚动） -->
        <div v-if="category === 'toBuilding'" v-loading="loading" class="project-advance__stats">
            <div v-for="stat in toBuildingStats" :key="stat.label" class="project-advance__stat">
                <strong>{{ missText(stat.value) }}<em>{{ stat.unit }}</em></strong>
                <span>{{ stat.label }}</span>
            </div>
        </div>

        <!-- 项目推进卡片列表 -->
        <div v-loading="loading" class="project-advance__list">
            <div
                v-for="item in visibleProjects"
                :key="item.id"
                class="project-advance__card is-clickable"
                :class="{
                    'is-starting': category === 'starting',
                    'is-red': item.lightKey === 'red'
                }"
                role="button"
                tabindex="0"
                :title="`查看${item.name}项目详情`"
                @click="openDetail(item)"
                @keyup.enter="openDetail(item)"
            >
                <div class="project-advance__card-head">
                    <div class="project-advance__title">
                        <span class="project-advance__seq">{{ item.seq }}</span>
                        <span class="project-advance__name" :title="item.name">{{ missText(item.name) }}</span>
                    </div>
                    <div class="project-advance__amount"><strong>{{ missText(item.amount) }}</strong> 亿</div>
                </div>

                <div class="project-advance__tags">
                    <span
                        v-if="item.light"
                        class="project-advance__light"
                        :style="{ color: item.light.color, backgroundColor: item.light.background }"
                    >
                        <i :style="{ background: item.light.dotBackground, boxShadow: item.light.dotShadow }" />{{ item.light.text }}
                    </span>
                    <span v-for="tag in item.tags" :key="tag" class="project-advance__tag">{{ tag }}</span>
                </div>

                <!-- 促开工项目：前期审批节点时间轴（已到达节点高亮，未到达置灰） -->
                <div v-if="item.stages" class="project-advance__timeline">
                    <i class="project-advance__timeline-track" />
                    <i class="project-advance__timeline-fill" :style="{ width: `${item.stageFill}%` }" />
                    <div v-for="stage in item.stages" :key="stage.key" class="project-advance__stage">
                        <span class="project-advance__stage-label">{{ missText(stage.shortLabel) }}</span>
                        <i class="project-advance__stage-dot" :class="{ 'is-pending': !stage.done }" />
                        <span class="project-advance__stage-date">{{ missText(stage.month) }}</span>
                    </div>
                </div>

                <!-- 续建 / 促开工转在建：形象进度 -->
                <div v-else class="project-advance__progress">
                    <div class="project-advance__progress-row">
                        <span class="project-advance__progress-label">2026年形象进度计划</span>
                        <span class="project-advance__bar">
                            <i class="is-target" :style="{ width: `${Math.min(item.targetRate, 100)}%` }" />
                        </span>
                        <span class="project-advance__rate">{{ item.targetRate == null ? '-' : item.targetRate + '%' }}</span>
                    </div>
                    <div class="project-advance__progress-row">
                        <span class="project-advance__progress-label">总体形象进度</span>
                        <span class="project-advance__bar">
                            <i class="is-actual" :style="{ width: `${Math.min(item.actualRate, 100)}%` }" />
                        </span>
                        <span class="project-advance__rate">{{ item.actualRate == null ? '-' : item.actualRate + '%' }}</span>
                    </div>
                </div>
            </div>
            <Empty v-if="!visibleProjects.length" auto />
        </div>

        <!-- 续建项目详情弹窗 -->
        <ProjectDetail :visible.sync="detailVisible" :project-id="activeProjectId" />

        <!-- 促开工项目详情弹窗 -->
        <StartingDetail :visible.sync="startingVisible" :project-id="startingProjectId" />

        <!-- 促开工转在建详情弹窗 -->
        <ToBuildingDetail :visible.sync="toBuildingVisible" :project-id="toBuildingProjectId" />
    </div>
</template>

<script>
import { regionOptions } from '../../../selectors'
import Empty from '@/components/Empty'
import { missText } from '../../../miss-utils'
import ProjectDetail from './ProjectDetail'
import StartingDetail from './StartingDetail'
import ToBuildingDetail from './ToBuildingDetail'
import { getProjectsOverview, getProjects, getProjectStages } from '@/api/screen/project-online-progress-miss'
import {
    missBaseParams,
    missPageParams,
    missPickData,
    missPickList,
    inferIndustry,
    mapProjectRow,
    mapOverviewCounts,
    mapAdvanceCards,
    mapToBuildingStats,
    mapStagesByProject
} from '../../../progress-miss'

// 类别分段：计数由接口总览（接口1 categoryCounts）驱动，接口未返回时数值显示 '-'
const CATEGORY_DEFS = [
    { label: '续建项目', value: 'continued' },
    { label: '促开工项目', value: 'starting' },
    { label: '促开工转在建', value: 'toBuilding' }
]

// 所在地下拉：面板内首项按设计稿显示「宁波市」（全市）
const ADVANCE_REGION_OPTIONS = regionOptions.map(item =>
    item.value === 'all' ? { ...item, label: '宁波市' } : item
)

// 行业下拉：首项为「不筛选」，促开工类别按设计稿显示「水运合计」
const INDUSTRY_ALL = 'all'
const INDUSTRY_ITEMS = [
    { label: '公路', value: '公路' },
    { label: '水运', value: '水运' },
    { label: '市政', value: '市政' },
    { label: '铁路', value: '铁路' }
]

export default {
    name: 'ProjectAdvance',
    components: { Empty, ProjectDetail, StartingDetail, ToBuildingDetail },
    data() {
        return {
            categoryDefs: CATEGORY_DEFS,
            regionOptions: ADVANCE_REGION_OPTIONS,
            // 数据加载中：遮罩分块盖在数据区（汇总统计/卡片列表），类别与筛选条件保持可见；全部请求结束后按数据情况展示内容或空状态
            loading: true,
            // 默认选中「续建项目」
            category: 'continued',
            region: 'all',
            industry: INDUSTRY_ALL,
            keyword: '',
            // 续建项目详情弹窗
            detailVisible: false,
            activeProjectId: null,
            // 促开工项目详情弹窗
            startingVisible: false,
            startingProjectId: null,
            // 促开工转在建详情弹窗
            toBuildingVisible: false,
            toBuildingProjectId: null,
            // 接口数据（请求失败 / NO_DATA 时 missCounts 为 null → 计数 '-'；missRows 为空数组 → 列表空状态）
            missCounts: null,
            missRows: [],
            // 接口10 批复节点按项目分组的时间轴数据
            stageMap: {}
        }
    },
    computed: {
        // 类别分段计数（接口1 总览 categoryCounts）
        categories() {
            return this.categoryDefs.map(item => ({
                ...item,
                count: this.missCounts ? this.missCounts.categories[item.value] : null
            }))
        },
        industryOptions() {
            const first = this.category === 'starting' ? '水运合计' : '全部行业'
            return [{ label: first, value: INDUSTRY_ALL }].concat(INDUSTRY_ITEMS)
        },
        visibleProjects() {
            return mapAdvanceCards(this.filteredApiRows(), this.category, this.stageMap)
        },
        // 促开工转在建顶部汇总：项目数 / 总投资 / 2026年投资计划 / 1-6月完成投资
        // 列表为空（请求失败 / NO_DATA / 筛选无结果）时数值位显示 '-'
        toBuildingStats() {
            const rows = this.filteredApiRows()
            const stats = rows.length ? mapToBuildingStats(rows) : null
            return [
                { label: '项目数', unit: '个', value: stats ? stats.count : null },
                { label: '总投资', unit: '亿元', value: stats ? stats.totalInvest : null },
                { label: '2026年投资计划', unit: '亿元', value: stats ? stats.yearPlan : null },
                { label: '1-6月完成投资', unit: '亿元', value: stats ? stats.halfYear : null }
            ]
        }
    },
    created() {
        // 类别计数 / 项目清单 / 批复节点都结束后统一关闭 loading
        Promise.all([this.fetchCounts(), this.fetchProjects(), this.fetchStages()]).finally(() => {
            this.loading = false
        })
    },
    methods: {
        missText,
        async fetchAllPages(fetchPage) {
            const params = { ...missBaseParams(), ...missPageParams() }
            const first = await fetchPage(params)
            const rows = missPickList(first)
            const data = missPickData(first)
            const total = data && Number(data.total)
            if (!Number.isFinite(total) || total <= rows.length) return rows
            const pages = Math.ceil(total / params.pageSize)
            const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, index) =>
                fetchPage({ ...params, page: index + 2 })))
            return rows.concat(...rest.map(missPickList))
        },
        // 接口数据过滤：类别 / 所在地 / 行业 / 关键词（请求一次拉全量后本地联动）
        filteredApiRows() {
            const kw = this.keyword.trim()
            return this.missRows.filter(p => {
                const matchCategory = this.category === 'all' || p.category === this.category
                const matchRegion = this.region === 'all' || p.region === this.region
                const matchIndustry = this.industry === INDUSTRY_ALL || (p.industry || inferIndustry(p.name)) === this.industry
                const matchKeyword = !kw || (p.name || '').includes(kw)
                return matchCategory && matchRegion && matchIndustry && matchKeyword
            })
        },
        // 类别分段计数（接口1 总览 categoryCounts）
        fetchCounts() {
            return getProjectsOverview({ ...missBaseParams(), category: 'all' })
                .then(res => {
                    const data = missPickData(res)
                    this.missCounts = data ? mapOverviewCounts(data) : null
                })
                .catch(err => {
                    console.warn('[项目进度监管] 项目总览接口请求失败', err)
                    this.missCounts = null
                })
        },
        // 项目列表（接口3，一次拉全量后本地筛选联动）
        fetchProjects() {
            return this.fetchAllPages(getProjects)
                .then(rows => {
                    this.missRows = rows.map(mapProjectRow)
                })
                .catch(err => {
                    console.warn('[项目进度监管] 项目清单接口请求失败', err)
                    this.missRows = []
                })
        },
        // 批复节点（接口10，按项目分组供促开工时间轴使用）
        fetchStages() {
            return this.fetchAllPages(getProjectStages)
                .then(rows => {
                    this.stageMap = mapStagesByProject(rows)
                })
                .catch(err => {
                    console.warn('[项目进度监管] 批复节点接口请求失败', err)
                    this.stageMap = {}
                })
        },
        handleCategory(value) {
            if (value === this.category) return
            this.category = value
            this.industry = INDUSTRY_ALL
        },
        // 三类项目分别打开对应详情弹窗
        openDetail(item) {
            if (this.category === 'starting') {
                this.startingProjectId = item.id
                this.startingVisible = true
            } else if (this.category === 'toBuilding') {
                this.toBuildingProjectId = item.id
                this.toBuildingVisible = true
            } else {
                this.activeProjectId = item.id
                this.detailVisible = true
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
