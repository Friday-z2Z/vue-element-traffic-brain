<template>
    <div class="quality-supervise__body">
        <!-- 标题 + 年度 -->
        <div class="quality-supervise__section">
            <div class="quality-supervise__section-title">
                <i class="quality-supervise__diamond" />
                <span>人员打卡总览</span>
            </div>
            <YearPicker v-model="year" />
        </div>

        <!-- 蓝色汇总卡 -->
        <div class="quality-supervise__summary">
            <div class="quality-supervise__summary-main">
                <div class="quality-supervise__summary-total">
                    <span class="quality-supervise__summary-label">本月打卡</span>
                    <span class="quality-supervise__summary-value">{{ overview.total }}<em>次</em></span>
                </div>
                <div class="quality-supervise__summary-side">
                    <div class="quality-supervise__summary-item">
                        <span class="quality-supervise__summary-item-label">覆盖项目</span>
                        <span class="quality-supervise__summary-item-value">{{ overview.projectCount }}<em>个</em></span>
                    </div>
                    <div class="quality-supervise__summary-item">
                        <span class="quality-supervise__summary-item-label">打卡人员</span>
                        <span class="quality-supervise__summary-item-value">{{ overview.personCount }}<em>人</em></span>
                    </div>
                </div>
            </div>
            <div class="quality-supervise__bar">
                <span class="quality-supervise__bar-inner" :style="{ flexGrow: overview.insideCount }" />
                <span class="quality-supervise__bar-outer" :style="{ flexGrow: overview.outsideCount }" />
            </div>
            <div class="quality-supervise__legend">
                <span class="quality-supervise__legend-item">
                    <i class="quality-supervise__dot is-inner" />范围内 {{ overview.insideCount }} 人
                </span>
                <span class="quality-supervise__legend-item">
                    <i class="quality-supervise__dot is-outer" />范围外 {{ overview.outsideCount }} 人
                </span>
            </div>
        </div>

        <!-- 筛选 -->
        <ScreenFilterBar class="quality-supervise__filters">
            <el-select v-model="section" size="mini" popper-class="screen-select-dropdown" class="quality-supervise__select">
                <el-option v-for="item in sectionOptions" :key="item.id || 'all'" :label="item.name" :value="item.id" />
            </el-select>
            <el-input
                v-model="keyword"
                size="mini"
                class="quality-supervise__search"
                placeholder="请输入项目名称进行搜索"
                prefix-icon="el-icon-search"
                clearable
            />
            <button type="button" class="quality-supervise__btn" @click="handleReset">重置</button>
            <button type="button" class="quality-supervise__btn is-primary" @click="handleQuery">查询</button>
        </ScreenFilterBar>

        <!-- 人员打卡列表 -->
        <div class="quality-supervise__list">
            <div v-for="item in list" :key="item.id" class="quality-supervise__card">
                <span
                    class="quality-supervise__avatar"
                    :class="{ 'is-outer': item.scope === '范围外' }"
                >{{ item.avatar }}</span>
                <div class="quality-supervise__card-main">
                    <div class="quality-supervise__card-head">
                        <span class="quality-supervise__name">{{ item.name }}</span>
                        <span class="quality-supervise__badges">
                            <span
                                v-if="item.status"
                                class="quality-supervise__badge"
                                :class="item.status === '预警' ? 'is-outer' : 'is-normal'"
                            >{{ item.status }}</span>
                            <span
                                v-if="item.scope"
                                class="quality-supervise__badge"
                                :class="item.scope === '范围外' ? 'is-outer' : 'is-inner'"
                            >{{ item.scope }}</span>
                        </span>
                    </div>
                    <div v-if="item.project" class="quality-supervise__project" :title="item.project">{{ item.project }}</div>
                    <div v-if="item.time || item.source" class="quality-supervise__meta">
                        <template v-if="item.time">打卡时间: {{ item.time }}</template>
                        <template v-if="item.time && item.source"> · </template>
                        <template v-if="item.source">来源: <span class="quality-supervise__source">{{ item.source }}</span></template>
                    </div>
                </div>
            </div>
            <div v-if="!list.length" class="quality-supervise__empty">暂无打卡记录</div>
        </div>
    </div>
</template>

<script>
import { ScreenFilterBar } from '@/views/screen/components'
import YearPicker from '../../YearPicker'
import { overview } from '../quality-supervise'
import { getCurrentMonth, getCurrentYear } from '@/views/screen/utils/date'
import { getAttendanceList, getAttendancePunchesOverview } from '@/api/link/quality'
import { getProjectSections } from '@/api/screen/project-online-progress-miss'

// 打卡记录状态映射：normal / warning
const STATUS_TEXT = {
    normal: '正常',
    warning: '预警'
}

// 「全部标段」伪选项，value 为空串时不向接口传 projectSectionId
const ALL_SECTIONS = [{ id: '', name: '全部标段' }]

export default {
    name: 'CheckinTab',
    components: { ScreenFilterBar, YearPicker },
    data() {
        return {
            overview: {
                ...overview,
                total: 0,
                projectCount: 0,
                personCount: 0,
                insideCount: 0,
                outsideCount: 0
            },
            // 标段下拉选项，来自 /v1/link/project-sections
            sectionOptions: ALL_SECTIONS,
            // 打卡记录列表，来自 /v1/link/quality/attendances
            list: [],
            year: getCurrentYear(),
            section: '',
            keyword: '',
            // 点击「查询」后才生效的筛选条件（标段存 id）
            appliedSection: '',
            appliedKeyword: ''
        }
    },
    watch: {
        // 年度切换只影响打卡记录列表；总览卡为「本月打卡」固定当月口径，不随年度变化
        year() {
            this.fetchList()
        }
    },
    mounted() {
        this.fetchSections()
        this.fetchOverview()
        this.fetchList()
    },
    methods: {
        // 标段列表：/v1/link/project-sections（id 作 projectSectionId 查询值，name 作展示文案）
        fetchSections() {
            return getProjectSections({ page: 1, pageSize: 100 })
                .then(res => {
                    const data = res?.data || {}
                    const sections = (data.list || [])
                        .filter(item => item?.id)
                        .map(item => ({ id: String(item.id), name: item.name || item.sectionCode || String(item.id) }))
                    this.sectionOptions = ALL_SECTIONS.concat(sections)
                })
                .catch(() => {})
        },
        // 总览（本月打卡 / 覆盖项目 / 打卡人员 / 范围内外人员）：来自打卡流水统计
        // /v1/link/quality/attendance-punches/overview，与甬路品质面板顶部「本月打卡」同一口径
        fetchOverview() {
            return getAttendancePunchesOverview({ month: getCurrentMonth() })
                .then(res => this.applyOverview(res?.data || {}))
                .catch(() => {})
        },
        applyOverview(data) {
            const summary = data?.dataState === 'AVAILABLE' ? data.overview || {} : {}
            this.overview = {
                title: overview.title,
                total: Number(summary.total) || 0,
                projectCount: Number(summary.projectCount) || 0,
                personCount: Number(summary.personCount) || 0,
                insideCount: Number(summary.insideCount) || 0,
                outsideCount: Number(summary.outsideCount) || 0
            }
        },
        fetchList() {
            const params = {
                page: 1,
                pageSize: 100,
                year: Number(this.year) || undefined,
                projectSectionId: this.appliedSection || undefined,
                keyword: this.appliedKeyword.trim() || undefined
            }
            return getAttendanceList(params)
                .then(res => {
                    const data = res?.data || {}
                    this.list = (data.list || []).map(item => this.mapCheckin(item))
                })
                .catch(() => {
                    this.list = []
                })
        },
        mapCheckin(item) {
            const name = item?.name || ''
            const recordDate = item?.recordDate || ''
            return {
                id: item?.id,
                avatar: name.slice(0, 1),
                name,
                status: STATUS_TEXT[item?.status] || '',
                // 以下字段接口契约未返回，后端若通过扩展字段提供则透出，否则不显示
                scope: item?.scope || '',
                project: item?.projectName || item?.sectionName || '',
                time: recordDate.slice(5, 10),
                source: item?.source || ''
            }
        },
        handleQuery() {
            this.appliedSection = this.section
            this.appliedKeyword = this.keyword
            this.fetchList()
        },
        handleReset() {
            this.section = ''
            this.keyword = ''
            this.appliedSection = ''
            this.appliedKeyword = ''
            this.fetchList()
        }
    }
}
</script>
