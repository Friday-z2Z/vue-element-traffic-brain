<template>
    <ScreenPanel :fill="true" :body-padding="0">
        <div class="invest-supervise">
            <!-- 顶部页签 + 返回 -->
            <div class="invest-supervise__header">
                <ScreenSegmenter
                    :value="activeTab"
                    :options="tabs"
                    block
                    class="invest-supervise__tabs"
                    @change="handleTabChange"
                />
                <button
                    type="button"
                    class="invest-supervise__back"
                    :style="{ backgroundImage: `url(${backIcon})` }"
                    aria-label="返回"
                    @click="$emit('back')"
                />
            </div>

            <!-- loading 下沉到各数据区（投资情况表 / 项目卡片列表），页签、筛选、搜索条件保持可见；子页签模块各自管理自己的 loading -->
            <div class="invest-supervise__body">
                <template v-if="activeTab === 'invest'">
                    <!-- 投资情况（接口1 investmentSummary；请求失败 / NO_DATA 时显示空状态） -->
                    <div v-if="summary && summary.length" v-loading="loading" class="invest-supervise__summary">
                        <div class="invest-supervise__summary-row invest-supervise__summary-row--head">
                            <span class="invest-supervise__summary-cell invest-supervise__summary-cell--name">投资情况</span>
                            <span class="invest-supervise__summary-cell">计划（亿元）</span>
                            <span class="invest-supervise__summary-cell">完成（亿元）</span>
                            <span class="invest-supervise__summary-cell">完成率</span>
                        </div>
                        <div v-for="row in summary" :key="row.key" class="invest-supervise__summary-row">
                            <span class="invest-supervise__summary-cell invest-supervise__summary-cell--name">{{ row.label }}</span>
                            <span class="invest-supervise__summary-cell">{{ missText(row.plan) }}</span>
                            <span class="invest-supervise__summary-cell">{{ missText(row.done) }}</span>
                            <span class="invest-supervise__summary-cell invest-supervise__summary-cell--rate">{{ missText(row.rate) }}</span>
                        </div>
                    </div>
                    <Empty v-else v-loading="loading" auto style="height: fit-content;" />

                    <!-- 行业 + 搜索（筛选/搜索条件不加 loading） -->
                    <div class="invest-supervise__filters">
                        <el-select
                            v-model="industry"
                            popper-class="screen-select-dropdown"
                            class="invest-supervise__industry"
                        >
                            <el-option v-for="item in industryOptions" :key="item" :label="item" :value="item" />
                        </el-select>
                        <el-input
                            v-model="keyword"
                            class="invest-supervise__search"
                            placeholder="输入项目名称进行搜索"
                            prefix-icon="el-icon-search"
                            clearable
                        />
                    </div>

                    <!-- 投资进度标题 + 状态筛选 -->
                    <div class="invest-supervise__section">
                        <div class="invest-supervise__section-title">
                            <i class="invest-supervise__diamond" />
                            <span>投资进度</span>
                        </div>
                        <ScreenSegmenter
                            :value="status"
                            :options="statusTabs"
                            variant="flat"
                            track-bg="#fff"
                            track-border="1px solid #BCDAFF"
                            track-radius="6px"
                            track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                            class="invest-supervise__seg"
                            @change="handleStatusChange"
                        />
                    </div>

                    <!-- 项目卡片列表（loading 只盖列表区） -->
                    <div v-loading="loading" class="invest-supervise__list">
                        <div
                            v-for="project in filteredProjects"
                            :key="project.id"
                            class="invest-supervise__card"
                            role="button"
                            tabindex="0"
                            :title="`查看${project.name}投资进度详情`"
                            @click="openDetail(project)"
                            @keyup.enter="openDetail(project)"
                        >
                            <div class="invest-supervise__card-head">
                                <span class="invest-supervise__dot" :style="{ backgroundColor: dotColor(project.status) }" />
                                <span class="invest-supervise__name" :title="project.name">{{ missText(project.name) }}</span>
                                <span class="invest-supervise__tags">
                                    <span v-for="tag in project.tags" :key="tag" class="invest-supervise__tag">{{ tag }}</span>
                                </span>
                            </div>
                            <div class="invest-supervise__metrics">
                                <div
                                    v-for="(group, gi) in project.metricGroups"
                                    :key="gi"
                                    class="invest-supervise__metric-group"
                                >
                                    <div v-for="m in group" :key="m.key" class="invest-supervise__metric">
                                        <span class="invest-supervise__metric-label">{{ m.label }}</span>
                                        <span class="invest-supervise__metric-bar">
                                            <i :style="{ width: barWidth(m.value), background: m.color }" />
                                        </span>
                                        <span class="invest-supervise__metric-value">{{ m.value == null ? '-' : m.value.toFixed(2) + '亿' }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <Empty v-if="!filteredProjects.length" auto class="u-flex-fill" />
                    </div>
                </template>

                <PreProgress v-else-if="activeTab === 'pre'" />

                <ProjectAdvance v-else-if="activeTab === 'advance'" />

                <IssueMonitor v-else-if="activeTab === 'issue'" />

                <Empty v-else auto image-size="0px" description="该模块建设中" />
            </div>

            <!-- 点击具体投资进度项目 → 投资进度详情 -->
            <InvestProjectDetail
                :visible.sync="detailVisible"
                :project-id="activeProjectId"
            />
        </div>
    </ScreenPanel>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import { ScreenPanel, ScreenSegmenter } from '@/views/screen/components'
import Empty from '@/components/Empty'
import InvestProjectDetail from './InvestProjectDetail'
import PreProgress from './PreProgress'
import ProjectAdvance from './ProjectAdvance'
import IssueMonitor from './IssueMonitor'
import { missText } from '../../miss-utils'
import { getProjectsOverview, getProjects } from '@/api/screen/project-online-progress-miss'
import { missBaseParams, missPageParams, missPickData, missPickList, mapInvestSummary, mapInvestProjects } from '../../progress-miss'

// 顶部页签（UI 配置）
const SUPERVISE_TABS = [
    { value: 'invest', label: '投资监管' },
    { value: 'pre', label: '前期进度' },
    { value: 'advance', label: '项目推进' },
    { value: 'issue', label: '问题监测' }
]
// 行业筛选下拉（UI 配置）
const INDUSTRY_OPTIONS = ['全部行业', '公路', '水运', '市政', '铁路']
// 投资进度状态筛选（UI 配置）
const INVEST_STATUS_TABS = [
    { label: '全部', value: 'all' },
    { label: '正常', value: 'normal' },
    { label: '需关注', value: 'watch' }
]

// 投资指标基准值（进度条按此归一，设计稿最长条约 85%）
const BAR_REF = 62

export default {
    name: 'InvestSupervise',
    components: { ScreenPanel, ScreenSegmenter, Empty, InvestProjectDetail, PreProgress, ProjectAdvance, IssueMonitor },
    data() {
        return {
            backIcon,
            // 数据加载中：遮罩盖在骨架之上，全部请求结束后按数据情况展示内容或空状态
            loading: true,
            tabs: SUPERVISE_TABS,
            industryOptions: INDUSTRY_OPTIONS,
            statusTabs: INVEST_STATUS_TABS,
            // 本面板自己的类别筛选（与其他面板互不影响，默认全部）
            category: 'all',
            activeTab: 'invest',
            industry: INDUSTRY_OPTIONS[0],
            keyword: '',
            status: 'all',
            // 投资进度详情弹窗
            detailVisible: false,
            activeProjectId: null,
            // 接口数据：汇总表请求失败 / NO_DATA 时为 null（空状态）；项目列表为空数组（空状态）
            missSummary: null,
            missProjects: []
        }
    },
    computed: {
        // 投资情况汇总表（接口1 investmentSummary）
        summary() {
            return this.missSummary
        },
        // 项目卡片列表（接口3，按年度计划投资倒序）
        projects() {
            return this.missProjects || []
        },
        filteredProjects() {
            const kw = this.keyword.trim()
            return this.projects.filter(project => {
                const matchStatus =
                    this.status === 'all' ||
                    (this.status === 'normal' && project.status === 'normal') ||
                    (this.status === 'watch' && project.status !== 'normal')
                const matchKeyword = !kw || (project.name || '').includes(kw)
                return matchStatus && matchKeyword
            })
        }
    },
    created() {
        // 汇总表 + 项目列表都结束后统一关闭 loading
        Promise.all([this.fetchSummary(), this.fetchProjects()]).finally(() => {
            this.loading = false
        })
    },
    methods: {
        missText,
        // 投资情况汇总表（接口1 investmentSummary）
        fetchSummary() {
            return getProjectsOverview({ ...missBaseParams(), category: 'all' })
                .then(res => {
                    const data = missPickData(res)
                    this.missSummary = data ? mapInvestSummary(data) : null
                })
                .catch(err => {
                    console.warn('[项目进度监管] 投资情况汇总接口请求失败', err)
                    this.missSummary = null
                })
        },
        // 项目卡片列表（接口3，按年度计划投资倒序）
        fetchProjects() {
            return getProjects({ ...missBaseParams(), ...missPageParams(), sortBy: 'annualPlan', sortDirection: 'desc' })
                .then(res => {
                    this.missProjects = mapInvestProjects(missPickList(res))
                })
                .catch(err => {
                    console.warn('[项目进度监管] 投资项目列表接口请求失败', err)
                    this.missProjects = []
                })
        },
        handleTabChange(payload) {
            if (payload && payload.value) this.activeTab = payload.value
        },
        handleStatusChange(payload) {
            if (payload && payload.value) this.status = payload.value
        },
        openDetail(project) {
            if (!project) return
            this.activeProjectId = project.id
            this.detailVisible = true
        },
        dotColor(status) {
            return { normal: '#22c7a5', watch: '#f5a623', lag: '#f56c6c' }[status] || '#22c7a5'
        },
        barWidth(value) {
            return `${Math.min(100, ((value || 0) / BAR_REF) * 100)}%`
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
