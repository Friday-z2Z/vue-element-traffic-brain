<template>
    <div class="starting-detail-dialog">
        <ScreenDialog
            :visible.sync="innerVisible"
            :width="1000"
            title="促开工项目详情"
            subtitle="数据来源：附件1 促开工项目6月完成情况表"
        >
            <div class="starting-detail">
                <!-- 项目抬头 -->
                <div class="starting-detail__project">
                    <div class="starting-detail__project-line">
                        <i class="starting-detail__project-icon" />
                        <span class="starting-detail__name">{{ detail.name }}</span>
                        <span class="starting-detail__tag">促开工项目</span>
                    </div>
                    <div class="starting-detail__meta">
                        <span><label>类别：</label>{{ detail.category }}</span>
                        <span><label>所在地：</label>{{ detail.region }}</span>
                        <span><label>计划开工：</label>{{ detail.planStart }}</span>
                        <span><label>责任单位：</label>{{ detail.unit }}</span>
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
                            <span class="starting-detail__node-label">{{ node.label }}</span>
                            <i class="starting-detail__node-dot" :class="{ 'is-pending': !node.done }" />
                            <span class="starting-detail__node-month">{{ node.month }}</span>
                        </div>
                    </div>
                </section>

                <!-- 三项规模指标 -->
                <div class="starting-detail__stats">
                    <div v-for="item in detail.figures" :key="item.key" class="starting-detail__stat">
                        <span class="starting-detail__stat-label">{{ item.label }}</span>
                        <span class="starting-detail__stat-value">
                            {{ item.value }}<em>{{ item.unit }}</em>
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
                        <p class="starting-detail__note-text">{{ detail.problem }}</p>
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
                        <p class="starting-detail__note-text">{{ detail.suggestion }}</p>
                    </section>
                </div>

                <div class="starting-detail__source">数据来源：{{ detail.source }}</div>
            </div>
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { buildStartingDetail } from '../../advance'

export default {
    name: 'StartingProjectDetail',
    components: { ScreenDialog },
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
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        detail() {
            return buildStartingDetail(this.projectId)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
