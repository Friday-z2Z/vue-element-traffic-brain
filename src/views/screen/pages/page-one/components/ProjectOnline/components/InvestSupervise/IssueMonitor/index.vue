<template>
    <div class="issue-monitor">
        <!-- 亮灯总览 -->
        <section class="issue-monitor__board issue-monitor__board--overview">
            <div class="issue-monitor__head">
                <strong class="issue-monitor__head-title">亮灯总览</strong>
                <span class="issue-monitor__head-sub">全市 {{ overview.total }} 个项目</span>
                <span class="issue-monitor__head-rate">
                    <em>绿灯率</em><strong>{{ overview.greenRate }}%</strong>
                </span>
            </div>
            <div class="issue-monitor__overview">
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
            <div class="issue-monitor__legend">
                <span v-for="item in overview.legend" :key="item.key" :style="{ color: item.color }">
                    <i :style="{ backgroundColor: item.color }" />{{ item.label }} {{ item.value }} {{ item.percent }}%
                </span>
            </div>
        </section>

        <!-- 亮灯分类统计 -->
        <section class="issue-monitor__board">
            <div class="issue-monitor__head">
                <strong class="issue-monitor__head-title">亮灯分类统计</strong>
                <span class="issue-monitor__head-extra">按项目类型</span>
            </div>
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
        </section>

        <!-- 项目问题分布 -->
        <section class="issue-monitor__board">
            <div class="issue-monitor__head">
                <strong class="issue-monitor__head-title">项目问题分布</strong>
                <span class="issue-monitor__head-extra">共 {{ problemDist.total }} 个项目</span>
            </div>
            <div class="issue-monitor__dist">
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
        </section>

        <!-- 问题类型分布 -->
        <section class="issue-monitor__board">
            <div class="issue-monitor__head">
                <strong class="issue-monitor__head-title">问题类型分布</strong>
                <span class="issue-monitor__head-extra">按主因归类</span>
            </div>
            <div v-for="item in issueTypes" :key="item.key" class="issue-monitor__type-row">
                <span class="issue-monitor__type-label">{{ item.label }}</span>
                <span class="issue-monitor__type-track">
                    <i :style="{ width: typeWidth(item.value), backgroundColor: item.color }" />
                </span>
                <span class="issue-monitor__type-value">{{ item.value }}</span>
            </div>
        </section>

        <!-- 重点关注项目 -->
        <div class="issue-monitor__section">
            <div class="issue-monitor__section-title">
                <i class="issue-monitor__diamond" />
                <span>重点关注项目</span>
            </div>
            <span class="issue-monitor__focus-count">{{ focusProjects.length }}个项目</span>
        </div>

        <div class="issue-monitor__focus-list">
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
                    <span class="issue-monitor__card-name" :title="item.name">{{ item.name }}</span>
                    <span class="issue-monitor__card-unit">{{ item.unit }}</span>
                </div>
                <div class="issue-monitor__card-text" :title="item.text">{{ item.text }}</div>
            </div>
            <Empty v-if="!focusProjects.length" auto image-size="0px" description="暂无重点关注项目" />
        </div>
    </div>
</template>

<script>
import {
    buildLightOverview,
    buildLightCategoryRows,
    buildProblemDist,
    buildIssueTypes,
    buildFocusProjects
} from '../issue'
import { filterBy } from '../../../filterStore'
import Empty from '@/components/Empty'

// 环形分布图：与前期进度页一致，以 100×100 viewBox 绘制多段圆弧，段间留少量间隙
const DONUT_RADIUS = 38
const DONUT_STROKE = 13
const SEGMENT_GAP = 2.2

const LIGHT_SEGMENTS = [
    { key: 'green', label: '绿', color: '#22c7a5' },
    { key: 'yellow', label: '黄', color: '#f5a623' },
    { key: 'red', label: '红', color: '#e05a5a' }
]

export default {
    name: 'IssueMonitor',
    components: { Empty },
    data() {
        return {
            lights: LIGHT_SEGMENTS,
            donutRadius: DONUT_RADIUS,
            donutStroke: DONUT_STROKE,
            maxTypeCount: 8 // 问题类型条形归一基准（设计稿最长条约 8 个）
        }
    },
    computed: {
        list() {
            return filterBy()
        },
        overview() {
            return buildLightOverview(this.list)
        },
        categoryRows() {
            return buildLightCategoryRows(this.list)
        },
        problemDist() {
            return buildProblemDist(this.list)
        },
        issueTypes() {
            return buildIssueTypes(this.list)
        },
        focusProjects() {
            return buildFocusProjects(this.list)
        },
        // 参考图为 3 行网格：按项目总数计算列数（向上取整，避免出现半行）
        gridColumns() {
            return Math.max(1, Math.ceil(this.overview.cells.length / 3))
        },
        donutSegments() {
            const circumference = 2 * Math.PI * DONUT_RADIUS
            const total = this.problemDist.total || 1
            let start = 0
            return this.problemDist.items.map(item => {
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
    methods: {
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
