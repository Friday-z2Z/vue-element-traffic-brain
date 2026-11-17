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
                <strong>{{ item.count }}</strong>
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
        <div v-if="category === 'toBuilding'" class="project-advance__stats">
            <div v-for="stat in toBuildingStats" :key="stat.label" class="project-advance__stat">
                <strong>{{ stat.value }}<em>{{ stat.unit }}</em></strong>
                <span>{{ stat.label }}</span>
            </div>
        </div>

        <!-- 项目推进卡片列表 -->
        <div class="project-advance__list">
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
                        <span class="project-advance__name" :title="item.name">{{ item.name }}</span>
                    </div>
                    <div class="project-advance__amount"><strong>{{ item.amount }}</strong> 亿</div>
                </div>

                <div class="project-advance__tags">
                    <span class="project-advance__light" :style="{ color: item.light.color, backgroundColor: item.light.background }">
                        <i :style="{ background: item.light.dotBackground, boxShadow: item.light.dotShadow }" />{{ item.light.text }}
                    </span>
                    <span v-for="tag in item.tags" :key="tag" class="project-advance__tag">{{ tag }}</span>
                </div>

                <!-- 促开工项目：前期审批节点时间轴（已到达节点高亮，未到达置灰） -->
                <div v-if="item.stages" class="project-advance__timeline">
                    <i class="project-advance__timeline-track" />
                    <i class="project-advance__timeline-fill" :style="{ width: `${item.stageFill}%` }" />
                    <div v-for="stage in item.stages" :key="stage.key" class="project-advance__stage">
                        <span class="project-advance__stage-label">{{ stage.shortLabel }}</span>
                        <i class="project-advance__stage-dot" :class="{ 'is-pending': !stage.done }" />
                        <span class="project-advance__stage-date">{{ stage.month }}</span>
                    </div>
                </div>

                <!-- 续建 / 促开工转在建：形象进度 -->
                <div v-else class="project-advance__progress">
                    <div class="project-advance__progress-row">
                        <span class="project-advance__progress-label">2026年形象进度计划</span>
                        <span class="project-advance__bar">
                            <i class="is-target" :style="{ width: `${Math.min(item.targetRate, 100)}%` }" />
                        </span>
                        <span class="project-advance__rate">{{ item.targetRate }}%</span>
                    </div>
                    <div class="project-advance__progress-row">
                        <span class="project-advance__progress-label">总体形象进度</span>
                        <span class="project-advance__bar">
                            <i class="is-actual" :style="{ width: `${Math.min(item.actualRate, 100)}%` }" />
                        </span>
                        <span class="project-advance__rate">{{ item.actualRate }}%</span>
                    </div>
                </div>
            </div>
            <Empty v-if="!visibleProjects.length" auto image-size="0px" description="暂无符合条件的项目" />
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
import {
    advanceCategories,
    advanceRegionOptions,
    buildIndustryOptions,
    INDUSTRY_ALL,
    inferIndustry,
    buildAdvanceProjects,
    buildToBuildingStats
} from '../advance'
import { filterBy, getRegionFiltered } from '../../../filterStore'
import { aggregate } from '../../../selectors'
import Empty from '@/components/Empty'
import ProjectDetail from './ProjectDetail'
import StartingDetail from './StartingDetail'
import ToBuildingDetail from './ToBuildingDetail'

export default {
    name: 'ProjectAdvance',
    components: { Empty, ProjectDetail, StartingDetail, ToBuildingDetail },
    data() {
        return {
            categoryDefs: advanceCategories,
            regionOptions: advanceRegionOptions,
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
            toBuildingProjectId: null
        }
    },
    computed: {
        // 类别分段计数：随所在地联动取台账真实分布（与重点项目推进总览同源）
        categories() {
            const totals = aggregate(getRegionFiltered()).categoryTotals
            return this.categoryDefs.map(item => ({ ...item, count: totals[item.value] }))
        },
        industryOptions() {
            return buildIndustryOptions(this.category)
        },
        visibleProjects() {
            return buildAdvanceProjects(this.filteredRaw(), this.category)
        },
        // 促开工转在建顶部汇总：项目数 / 总投资 / 2026年投资计划 / 1-6月完成投资
        toBuildingStats() {
            const stats = buildToBuildingStats(this.filteredRaw())
            return [
                { label: '项目数', unit: '个', value: stats.count },
                { label: '总投资', unit: '亿元', value: stats.totalInvest },
                { label: '2026年投资计划', unit: '亿元', value: stats.yearPlan },
                { label: '1-6月完成投资', unit: '亿元', value: stats.halfYear }
            ]
        }
    },
    methods: {
        // 台账原始过滤：所在地 / 行业 / 关键词
        filteredRaw() {
            const kw = this.keyword.trim()
            return filterBy(this.category).filter(p => {
                const matchRegion = this.region === 'all' || p.region === this.region
                const matchIndustry = this.industry === INDUSTRY_ALL || inferIndustry(p.name) === this.industry
                const matchKeyword = !kw || p.name.includes(kw)
                return matchRegion && matchIndustry && matchKeyword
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
