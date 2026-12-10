<template>
    <div class="starting-detail-dialog">
        <ScreenDialog
            :visible.sync="innerVisible"
            :width="1000"
            title="促开工项目详情"
            :subtitle="subtitle"
        >
            <div v-if="detail" class="starting-detail">
                <!-- 项目抬头 -->
                <div class="starting-detail__project">
                    <div class="starting-detail__project-line">
                        <i class="starting-detail__project-icon" />
                        <span class="starting-detail__name">{{ missText(detail.name) }}</span>
                        <span class="starting-detail__tag">促开工项目</span>
                    </div>
                    <div class="starting-detail__meta">
                        <span><label>类别：</label>{{ missText(detail.category) }}</span>
                        <span><label>所在地：</label>{{ missText(detail.region) }}</span>
                        <span><label>计划开工：</label>{{ missText(detail.planStart) }}</span>
                        <span><label>责任单位：</label>{{ missText(detail.unit) }}</span>
                    </div>
                </div>

                <!-- 关键批复节点 -->
                <section class="starting-detail__panel">
                    <div class="starting-detail__panel-head">
                        <span class="starting-detail__panel-title">
                            <i class="starting-detail__diamond" />关键批复节点
                        </span>
                        <span class="starting-detail__red-note">红头表头5项</span>
                    </div>
                    <div class="starting-detail__timeline">
                        <i class="starting-detail__timeline-track" />
                        <i class="starting-detail__timeline-fill" :style="{ width: `${detail.stageFill}%` }" />
                        <div v-for="node in detail.nodes" :key="node.key" class="starting-detail__node">
                            <span class="starting-detail__node-label">{{ missText(node.label) }}</span>
                            <i class="starting-detail__node-dot" :class="{ 'is-pending': !node.done }" />
                            <span class="starting-detail__node-month">{{ missText(node.month) }}</span>
                        </div>
                    </div>
                </section>

                <!-- 三项规模指标 -->
                <div class="starting-detail__stats">
                    <div v-for="item in detail.figures" :key="item.key" class="starting-detail__stat">
                        <span class="starting-detail__stat-label">{{ item.label }}</span>
                        <span class="starting-detail__stat-value">
                            {{ item.value == null ? '-' : item.value }}<em>{{ item.unit }}</em>
                        </span>
                    </div>
                </div>

                <!-- 存在问题 / 协调建议 -->
                <div class="starting-detail__board">
                    <section class="starting-detail__note is-warning">
                        <div class="starting-detail__note-head">
                            <span class="starting-detail__note-title">
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                    <path d="M3.4 2v12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                                    <path d="M3.9 2.6h8l-1.7 2.9 1.7 2.9h-8V2.6Z" fill="currentColor" />
                                </svg>
                                存在问题
                            </span>
                            <span class="starting-detail__note-index">01</span>
                        </div>
                        <p class="starting-detail__note-text">{{ missText(detail.problem) }}</p>
                    </section>

                    <section class="starting-detail__note is-advice">
                        <div class="starting-detail__note-head">
                            <span class="starting-detail__note-title">
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                    <rect x="3.3" y="3.2" width="9.4" height="11.2" rx="1.4" stroke="currentColor" stroke-width="1.3" />
                                    <path d="M6.2 3.2V2h3.6v1.2" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
                                    <path d="M6 7h4M6 9.4h4M6 11.8h2.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
                                </svg>
                                协调建议
                            </span>
                            <span class="starting-detail__note-index">02</span>
                        </div>
                        <p class="starting-detail__note-text">{{ missText(detail.suggestion) }}</p>
                    </section>
                </div>

                <div class="starting-detail__source">数据来源：{{ missText(detail.source) }}</div>
            </div>
            <Empty v-else v-loading="loading" auto />
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Empty from '@/components/Empty'
import { missText } from '../../../../miss-utils'
import { getProjectDetail } from '@/api/screen/project-online-progress-miss'
import { missBaseParams, missPickData, mapStartingDetail } from '../../../../progress-miss'

export default {
    name: 'StartingProjectDetail',
    components: { ScreenDialog, Empty },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        projectId: {
            type: [Number, String],
            default: null
        }
    },
    data() {
        return {
            // 弹窗类 loading：初始 false，打开拉取详情期间遮罩盖在 Empty 骨架之上
            loading: false,
            // 接口详情数据（请求失败 / NO_DATA 时为 null，弹窗主体显示空状态）
            fetchedDetail: null
        }
    },
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        subtitle() {
            // 接口暂无数据来源字段，缺失时显示 '-'
            return `数据来源：${missText(this.detail ? this.detail.source : null)}`
        },
        detail() {
            return this.fetchedDetail
        }
    },
    watch: {
        // 弹窗打开时按项目拉取详情
        visible(val) {
            if (val) this.fetchDetail()
        }
    },
    methods: {
        missText,
        // 项目详情（接口5，nodes 字段为关键批复节点）
        fetchDetail() {
            if (!this.projectId) return
            this.loading = true
            getProjectDetail(this.projectId, missBaseParams())
                .then(res => {
                    // 详情请求失败 / NO_DATA 时置 null，弹窗主体显示空状态
                    const data = missPickData(res)
                    this.fetchedDetail = data ? mapStartingDetail(data) : null
                })
                .catch(err => {
                    console.warn('[项目进度监管] 项目详情接口请求失败', err)
                    this.fetchedDetail = null
                })
                .finally(() => {
                    this.loading = false
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
