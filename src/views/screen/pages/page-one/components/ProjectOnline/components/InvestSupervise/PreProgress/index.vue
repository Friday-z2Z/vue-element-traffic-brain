<template>
    <div class="pre-progress">
        <!-- 顶部四个指标（接口15；请求失败 / NO_DATA 时显示空状态） -->
        <div v-if="stats" v-loading="loading" class="pre-progress__stats">
            <div v-for="stat in stats" :key="stat.key" class="pre-progress__stat">
                <div class="pre-progress__stat-figure">
                    <span class="pre-progress__stat-value">{{ stat.value }}</span>
                    <span class="pre-progress__stat-unit">{{ stat.unit }}</span>
                </div>
                <span class="pre-progress__stat-label">{{ stat.label }}</span>
            </div>
        </div>
        <Empty v-else v-loading="loading" auto style="height: fit-content;" />

        <!-- 领域分布 / 投资规模分布 -->
        <div class="pre-progress__boards">
            <section class="pre-progress__board">
                <div class="pre-progress__board-head">
                    <strong>领域分布</strong>
                    <span>共 {{ missText(domainTotal) }} 个</span>
                </div>
                <div v-loading="loading" class="pre-progress__domain-body">
                    <div v-if="domains.length" class="pre-progress__donut">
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
                        <div class="pre-progress__donut-center">
                            <strong>{{ domainTotal }}</strong>
                            <span>个项目</span>
                        </div>
                    </div>
                    <el-scrollbar v-if="domains.length" class="pre-progress__legend-scroll">
                        <ul class="pre-progress__legend">
                            <li v-for="item in domains" :key="item.key">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="pre-progress__legend-name">{{ item.name }}</span>
                                <span class="pre-progress__legend-value">{{ item.value }}个</span>
                                <span class="pre-progress__legend-percent">{{ item.percent }}%</span>
                            </li>
                        </ul>
                    </el-scrollbar>
                    <Empty v-else auto class="u-flex-fill-important" icon-hide />
                </div>
            </section>

            <section class="pre-progress__board">
                <div class="pre-progress__board-head">
                    <strong>投资规模分布</strong>
                </div>
                <div v-loading="loading" class="pre-progress__scales">
                    <template v-if="scales.length">
                        <div v-for="item in scales" :key="item.key" class="pre-progress__scale-row">
                            <span class="pre-progress__scale-label">{{ item.label }}</span>
                            <span class="pre-progress__scale-track">
                                <i :style="{ width: scaleWidth(item.value), backgroundColor: item.color }" />
                            </span>
                            <span class="pre-progress__scale-value">{{ item.value }}</span>
                        </div>
                    </template>
                    <Empty v-else auto class="u-flex-fill-important" icon-hide />
                </div>
            </section>
        </div>

        <!-- 前期谋划项目标题 -->
        <div class="pre-progress__section">
            <div class="pre-progress__section-title">
                <i class="pre-progress__diamond" />
                <span>前期谋划项目</span>
            </div>
            <div class="pre-progress__section-extra">
                <span>共 {{ missText(domainTotal) }} 个</span>
                <span v-if="deleteCount" class="pre-progress__delete-badge">待删除 {{ deleteCount }}</span>
            </div>
        </div>

        <!-- 项目清单 -->
        <div v-loading="loading" class="pre-progress__list">
            <div
                v-for="item in projects"
                :key="item.key"
                class="pre-progress__row"
                :class="{ 'is-delete': item.isDelete }"
            >
                <img class="pre-progress__row-icon" :src="item.icon" alt="">
                <div class="pre-progress__row-main">
                    <div class="pre-progress__row-title">
                        <span class="pre-progress__row-seq">{{ item.seq }}/</span><span class="pre-progress__row-name">{{ missText(item.name) }}</span>
                    </div>
                    <div class="pre-progress__row-meta">
                        <span v-for="tag in item.tags" :key="tag" class="pre-progress__tag">{{ tag }}</span>
                        <span class="pre-progress__row-org">{{ missText(item.org) }}</span>
                    </div>
                    <div v-if="item.feedback" class="pre-progress__row-feedback">
                        意见反馈：<b>{{ item.feedback }}</b>
                    </div>
                </div>
                <div class="pre-progress__row-side">
                    <div class="pre-progress__row-amount"><strong>{{ item.amount == null ? '-' : item.amount }}</strong> 亿</div>
                    <span class="pre-progress__row-status" :class="{ 'is-delete': item.isDelete }">
                        <i />{{ missText(item.statusText) }}
                    </span>
                </div>
            </div>
            <Empty v-if="!projects.length" auto description="暂无项目" style="height: 200px;" />
        </div>
    </div>
</template>

<script>
import Empty from '@/components/Empty'
import { missText } from '../../../miss-utils'
import { getProjectReserves, getProjectReservesOverview } from '@/api/screen/project-online-progress-miss'
import {
    missBaseParams,
    missPageParams,
    missPickData,
    missPickList,
    mapReserveStats,
    mapReserveDomains,
    mapReserveScales,
    mapReserveProjects
} from '../../../progress-miss'

// 环形分布图：以 100×100 viewBox 绘制多段圆弧，段间留少量间隙
const DONUT_RADIUS = 38
const DONUT_STROKE = 11
const SEGMENT_GAP = 1.6

export default {
    name: 'PreProgress',
    components: { Empty },
    data() {
        return {
            // 数据加载中：遮罩分块盖在各数据区（统计/分布/清单，分区标题露出），请求结束后按数据情况展示内容或空状态
            loading: true,
            // 接口数据（请求失败 / NO_DATA 时 stats 为 null → 统计空状态；domains / scales / projects 为空数组 → 各区空状态）
            stats: null,
            domains: [],
            domainTotal: null,
            scales: [],
            projects: [],
            // 投资规模横条归一基准（接口数据按最大档位动态取值；空数据时兜底 1 防除零）
            scaleBarRef: 1,
            donutRadius: DONUT_RADIUS,
            donutStroke: DONUT_STROKE
        }
    },
    computed: {
        deleteCount() {
            return this.projects.filter(item => item.isDelete).length
        },
        donutSegments() {
            const circumference = 2 * Math.PI * DONUT_RADIUS
            let start = 0
            return this.domains.map(item => {
                const span = circumference * item.percent / 100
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
        this.fetchReserves()
    },
    methods: {
        missText,
        // 前期储备项目：总览（接口15）+ 清单（接口14）
        fetchReserves() {
            Promise.all([
                getProjectReservesOverview(missBaseParams()).catch(err => {
                    console.warn('[项目进度监管] 前期储备总览接口请求失败', err)
                    return null
                }),
                getProjectReserves({ ...missBaseParams(), ...missPageParams() }).catch(err => {
                    console.warn('[项目进度监管] 前期储备清单接口请求失败', err)
                    return null
                })
            ]).then(([overviewRes, listRes]) => {
                const overview = missPickData(overviewRes)
                const list = missPickList(listRes)
                const projects = mapReserveProjects(list)
                this.projects = projects
                this.domains = mapReserveDomains(list)
                this.domainTotal = projects.length
                const scales = mapReserveScales(list)
                this.scales = scales.rows
                this.scaleBarRef = scales.barRef
                // 总览请求失败 / NO_DATA 时置 null，统计区显示空状态
                this.stats = overview ? mapReserveStats(overview, list) : null
            }).finally(() => {
                this.loading = false
            })
        },
        scaleWidth(value) {
            return `${Math.min(100, value / (this.scaleBarRef || 1) * 100)}%`
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
