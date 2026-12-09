<template>
    <div class="issue-monitor">
        <!-- 亮灯总览（接口3 项目行聚合；请求失败 / NO_DATA 时显示空状态） -->
        <section class="issue-monitor__board issue-monitor__board--overview">
            <div class="issue-monitor__head">
                <strong class="issue-monitor__head-title">亮灯总览</strong>
                <span v-if="overview" class="issue-monitor__head-sub">全市 {{ overview.total }} 个项目</span>
                <span v-else class="issue-monitor__head-sub">全市 - 个项目</span>
                <span v-if="overview" class="issue-monitor__head-rate">
                    <em>绿灯率</em><strong>{{ overview.greenRate }}%</strong>
                </span>
                <span v-else class="issue-monitor__head-rate">
                    <em>绿灯率</em><strong>-</strong>
                </span>
            </div>
            <template v-if="overview">
                <div v-loading="loading" class="issue-monitor__overview">
                    <div class="issue-monitor__alert">
                        <strong>{{ overview.alertCount }}</strong>
                        <span>黄灯及以上</span>
                    </div>
                    <div
                        class="issue-monitor__cells"
                        :style="{ gridTemplateColumns: 'repeat(' + gridColumns + ', minmax(0, 1fr))' }"
                    >
                        <i
                            v-for="cell in overview.cells"
                            :key="cell.id"
                            class="issue-monitor__cell"
                            :class="`is-${cell.light}`"
                        />
                    </div>
                </div>
                <div v-loading="loading" class="issue-monitor__legend">
                    <span v-for="item in overview.legend" :key="item.key" :style="{ color: item.color }">
                        <i :style="{ backgroundColor: item.color }" />{{ item.label }} {{ item.value }} {{ item.percent }}%
                    </span>
                </div>
            </template>
            <Empty v-else v-loading="loading" auto />
        </section>

        <!-- 亮灯分类统计 -->
        <section class="issue-monitor__board">
            <div class="issue-monitor__head">
                <strong class="issue-monitor__head-title">亮灯分类统计</strong>
                <span class="issue-monitor__head-extra">按项目类型</span>
            </div>
            <div v-if="categoryRows" v-loading="loading" class="issue-monitor__loading">
                <div v-for="row in categoryRows" :key="row.label" class="issue-monitor__cat">
                    <div class="issue-monitor__cat-row">
                        <span class="issue-monitor__cat-name">{{ row.label }}</span>
                        <span class="issue-monitor__cat-sub">{{ row.sub }}</span>
                        <span class="issue-monitor__cat-counts">
                            <b v-for="seg in row.countsList" :key="seg.key" :style="{ color: seg.color }">{{ seg.label }} {{ seg.value }}</b>
                        </span>
                    </div>
                    <div class="issue-monitor__cat-bar">
                        <i
                            v-for="seg in row.countsList"
                            :key="seg.key"
                            :style="{ width: segmentWidth(row, seg.key), backgroundColor: seg.color }"
                        />
                    </div>
                </div>
            </div>
            <Empty v-else v-loading="loading" auto />
        </section>

        <!-- 项目问题分布 -->
        <section class="issue-monitor__board">
            <div class="issue-monitor__head">
                <strong class="issue-monitor__head-title">项目问题分布</strong>
                <span v-if="problemDist" class="issue-monitor__head-extra">共 {{ problemDist.total }} 个项目</span>
                <span v-else class="issue-monitor__head-extra">共 - 个项目</span>
            </div>
            <template v-if="problemDist">
                <div v-loading="loading" class="issue-monitor__dist">
                    <div class="issue-monitor__donut">
                        <svg viewBox="0 0 100 100" aria-hidden="true">
                            <circle
                                v-for="seg in donutSegments"
                                :key="seg.key"
                                cx="50"
                                cy="50"
                                :r="donutRadius"
                                fill="none"
                                :stroke="seg.color"
                                :stroke-width="donutStroke"
                                :stroke-dasharray="seg.dash"
                                :stroke-dashoffset="seg.offset"
                                transform="rotate(-90 50 50)"
                            />
                        </svg>
                        <div class="issue-monitor__donut-center">
                            <strong>{{ problemDist.center }}</strong>
                            <span>有问题</span>
                        </div>
                    </div>
                    <ul class="issue-monitor__dist-legend">
                        <li v-for="item in problemDist.items" :key="item.key">
                            <i :style="{ backgroundColor: item.color }" />
                            <span class="issue-monitor__dist-name">{{ item.label }}</span>
                            <span class="issue-monitor__dist-value">{{ item.value }}</span>
                        </li>
                    </ul>
                </div>
            </template>
            <Empty v-else v-loading="loading" auto />
        </section>

        <!-- 问题类型分布 -->
        <section class="issue-monitor__board">
            <div class="issue-monitor__head">
                <strong class="issue-monitor__head-title">问题类型分布</strong>
                <span class="issue-monitor__head-extra">按主因归类</span>
            </div>
            <div v-if="issueTypes" v-loading="loading" class="issue-monitor__loading">
                <div v-for="item in issueTypes" :key="item.key" class="issue-monitor__type-row">
                    <span class="issue-monitor__type-label">{{ item.label }}</span>
                    <span class="issue-monitor__type-track">
                        <i :style="{ width: typeWidth(item.value), backgroundColor: item.color }" />
                    </span>
                    <span class="issue-monitor__type-value">{{ item.value }}</span>
                </div>
            </div>
            <Empty v-else v-loading="loading" auto />
        </section>

        <!-- 重点关注项目 -->
        <div class="issue-monitor__section">
            <div class="issue-monitor__section-title">
                <i class="issue-monitor__diamond" />
                <span>重点关注项目</span>
            </div>
            <span class="issue-monitor__focus-count">{{ focusProjects.length || '-' }}个项目</span>
        </div>

        <div v-loading="loading" class="issue-monitor__focus-list">
            <div
                v-for="item in focusProjects"
                :key="item.id"
                class="issue-monitor__card"
                :class="`is-${item.light}`"
            >
                <div class="issue-monitor__card-head">
                    <span
                        class="issue-monitor__card-light"
                        :style="{ color: item.lightStyle.color, backgroundColor: item.lightStyle.background }"
                    >
                        <i :style="{ background: item.lightStyle.dotBackground, boxShadow: item.lightStyle.dotShadow }" />{{ item.lightText }}
                    </span>
                    <span class="issue-monitor__card-name" :title="item.name">{{ missText(item.name) }}</span>
                    <span class="issue-monitor__card-unit">{{ missText(item.unit) }}</span>
                </div>
                <div class="issue-monitor__card-text" :title="item.text">{{ item.text }}</div>
            </div>
            <Empty v-if="!focusProjects.length" auto />
        </div>
    </div>
</template>

<script>
import Empty from '@/components/Empty'
import { missText } from '../../../miss-utils'
import { getProjects, getIssuesOverview, getProjectIssues } from '@/api/screen/project-online-progress-miss'
import {
    missBaseParams,
    missPageParams,
    missPickData,
    missPickList,
    mapProjectRow,
    mapIssueStatusDist,
    mapIssueTypes,
    mapLightOverview,
    mapLightCategoryRows,
    mapFocusProjects
} from '../../../progress-miss'

// 环形分布图：与前期进度页一致，以 100×100 viewBox 绘制多段圆弧，段间留少量间隙
const DONUT_RADIUS = 38
const DONUT_STROKE = 13
const SEGMENT_GAP = 2.2

export default {
    name: 'IssueMonitor',
    components: { Empty },
    data() {
        return {
            // 数据加载中：遮罩分块盖在各分区数据区（分区标题露出），全部请求结束后按数据情况展示内容或空状态
            loading: true,
            donutRadius: DONUT_RADIUS,
            donutStroke: DONUT_STROKE,
            maxTypeCount: 8, // 问题类型条形归一基准（设计稿最长条约 8 个）
            // 接口数据（请求失败 / NO_DATA / 空列表时各区块显示空状态）
            missList: null,
            missStatusDist: null,
            missTypes: null
        }
    },
    computed: {
        // 亮灯总览：项目清单为空（请求失败 / NO_DATA / 无数据）时为 null → 空状态
        overview() {
            return this.missList && this.missList.length ? mapLightOverview(this.missList) : null
        },
        // 亮灯分类统计
        categoryRows() {
            return this.missList && this.missList.length ? mapLightCategoryRows(this.missList) : null
        },
        // 问题状态分布：接口4 总览（待处理 / 办理中 / 已处置）；请求失败 / NO_DATA 时为 null → 空状态
        problemDist() {
            return this.missStatusDist
        },
        // 问题类型分布：接口12 按类型编码归类；请求失败 / NO_DATA 时为 null → 空状态
        issueTypes() {
            return this.missTypes
        },
        // 重点关注项目（有问题的项目，红→黄→绿排序）
        focusProjects() {
            return this.missList && this.missList.length ? mapFocusProjects(this.missList) : []
        },
        // 参考图为 3 行网格：按项目总数计算列数（向上取整，避免出现半行）
        gridColumns() {
            const count = this.overview ? this.overview.cells.length : 0
            return Math.max(1, Math.ceil(count / 3))
        },
        donutSegments() {
            const dist = this.problemDist
            if (!dist) return []
            const circumference = 2 * Math.PI * DONUT_RADIUS
            const total = dist.total || 1
            let start = 0
            return dist.items.map(item => {
                const span = circumference * item.value / total
                const length = Math.max(0, span - SEGMENT_GAP)
                const seg = {
                    key: item.key,
                    color: item.color,
                    dash: `${length.toFixed(2)} ${(circumference - length).toFixed(2)}`,
                    offset: `${(-start).toFixed(2)}`
                }
                start += span
                return seg
            })
        }
    },
    created() {
        // 项目清单 / 问题状态分布 / 问题类型清单都结束后统一关闭 loading
        Promise.all([this.fetchProjects(), this.fetchIssuesOverview(), this.fetchIssueTypes()]).finally(() => {
            this.loading = false
        })
    },
    methods: {
        missText,
        // 项目清单（接口3）：亮灯总览 / 分类统计 / 重点问题的数据源
        fetchProjects() {
            return getProjects({ ...missBaseParams(), ...missPageParams() })
                .then(res => {
                    this.missList = missPickList(res).map(mapProjectRow)
                })
                .catch(err => {
                    console.warn('[项目进度监管] 项目清单接口请求失败', err)
                    this.missList = null
                })
        },
        // 问题状态分布（接口4 总览：待处理 / 办理中 / 已处置）
        fetchIssuesOverview() {
            return getIssuesOverview({ ...missBaseParams() })
                .then(res => {
                    const data = missPickData(res)
                    this.missStatusDist = data ? mapIssueStatusDist(data) : null
                })
                .catch(err => {
                    console.warn('[项目进度监管] 问题状态分布接口请求失败', err)
                    this.missStatusDist = null
                })
        },
        // 问题类型分布（接口12 按问题类型编码归类）
        fetchIssueTypes() {
            return getProjectIssues({ ...missBaseParams(), ...missPageParams() })
                .then(res => {
                    const list = missPickList(res)
                    this.missTypes = list.length ? mapIssueTypes(list) : null
                    // 条宽归一基准随真实数据放大，避免写死 8 导致截断
                    if (this.missTypes) {
                        this.maxTypeCount = Math.max(8, ...this.missTypes.map(item => item.value))
                    }
                })
                .catch(err => {
                    console.warn('[项目进度监管] 问题类型清单接口请求失败', err)
                    this.missTypes = null
                })
        },
        segmentWidth(row, light) {
            const total = row.green + row.yellow + row.red
            return total ? `${(row[light] / total * 100).toFixed(1)}%` : '0%'
        },
        typeWidth(value) {
            return `${Math.min(100, value / this.maxTypeCount * 100)}%`
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
