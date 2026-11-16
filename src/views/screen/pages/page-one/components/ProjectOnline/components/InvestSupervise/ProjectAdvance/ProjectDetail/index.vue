<template>
    <div class="continued-detail-dialog">
        <ScreenDialog
            :visible.sync="innerVisible"
            :width="1000"
            :title="`${detail.typeLabel}项目详情`"
            :subtitle="`数据来源：附件1 ${detail.typeLabel}项目6月完成情况表`"
        >
            <div class="continued-detail">
                <!-- 项目抬头 -->
                <div class="continued-detail__project">
                    <div class="continued-detail__project-line">
                        <i class="continued-detail__project-icon" />
                        <span class="continued-detail__name">{{ detail.name }}</span>
                        <span class="continued-detail__tag">{{ detail.typeLabel }}</span>
                    </div>
                    <div class="continued-detail__meta">
                        <span><label>类别：</label>{{ detail.category }}</span>
                        <span><label>计划工期：</label>{{ detail.planDuration }}</span>
                        <span><label>路线总长：</label>{{ detail.routeLength ? `${detail.routeLength} 千米` : '—' }}</span>
                        <span><label>总投资：</label>{{ detail.totalInvest }} 亿元</span>
                        <span><label>责任单位：</label>{{ detail.unit }}</span>
                    </div>
                </div>

                <!-- 三项核心指标 -->
                <div class="continued-detail__stats">
                    <div class="continued-detail__stat">
                        <img class="continued-detail__stat-icon" :src="docBlue" alt="" />
                        <span class="continued-detail__stat-text">
                            <span class="continued-detail__stat-label">年度形象进度目标</span>
                            <strong class="continued-detail__stat-value">{{ detail.annualTarget }}%</strong>
                        </span>
                    </div>
                    <div class="continued-detail__stat">
                        <img class="continued-detail__stat-icon" :src="docBlue" alt="" />
                        <span class="continued-detail__stat-text">
                            <span class="continued-detail__stat-label">总体形象进度</span>
                            <strong class="continued-detail__stat-value">{{ detail.totalImage }}%</strong>
                        </span>
                    </div>
                    <div class="continued-detail__stat is-orange">
                        <img class="continued-detail__stat-icon" :src="docYellow" alt="" />
                        <span class="continued-detail__stat-text">
                            <span class="continued-detail__stat-label">1-6月完成占年度需完成</span>
                            <strong class="continued-detail__stat-value">{{ detail.extraRate.toFixed(1) }}%</strong>
                        </span>
                    </div>
                </div>

                <!-- 形象进度 / 前置条件 / 主要工程结构进度 -->
                <div class="continued-detail__board">
                    <div class="continued-detail__col">
                        <section class="continued-detail__panel">
                            <div class="continued-detail__panel-head">
                                <span class="continued-detail__panel-title">
                                    <i class="continued-detail__diamond" />形象进度
                                </span>
                                <span class="continued-detail__panel-note">目标 vs 实际</span>
                            </div>
                            <div class="continued-detail__rows">
                                <div v-for="row in detail.imageRows" :key="row.key" class="continued-detail__row">
                                    <span class="continued-detail__row-label">{{ row.label }}</span>
                                    <span class="continued-detail__row-track">
                                        <i :style="{ width: `${Math.min(row.value, 100)}%` }" />
                                    </span>
                                    <span class="continued-detail__row-value">{{ row.value }}%</span>
                                </div>
                            </div>
                        </section>

                        <section class="continued-detail__panel continued-detail__panel--cond">
                            <div class="continued-detail__panel-head">
                                <span class="continued-detail__panel-title">
                                    <i class="continued-detail__diamond" />前置条件
                                </span>
                                <span class="continued-detail__panel-note">二季度目标 → 6月实际</span>
                            </div>
                            <div class="continued-detail__rows">
                                <div v-for="item in detail.preconditions" :key="item.key" class="continued-detail__row">
                                    <span class="continued-detail__row-label">{{ item.label }}</span>
                                    <span class="continued-detail__row-track is-green">
                                        <i :style="{ width: `${Math.min(item.actual, 100)}%` }" />
                                    </span>
                                    <span class="continued-detail__row-value">{{ item.target }}% → {{ item.actual }}%</span>
                                </div>
                            </div>
                        </section>
                    </div>

                    <section class="continued-detail__panel continued-detail__panel--structure">
                        <div class="continued-detail__panel-head">
                            <span class="continued-detail__panel-title">
                                <i class="continued-detail__diamond" />主要工程结构进度
                            </span>
                            <span class="continued-detail__panel-note">6月实际</span>
                        </div>

                        <div class="continued-detail__rings" :style="{ gap: `${ringLayout.gap}px` }">
                            <RingProgress
                                v-for="item in detail.structures"
                                :key="item.key"
                                :value="item.value"
                                :size="ringLayout.size"
                                :stroke="ringLayout.stroke"
                                :value-size="ringLayout.valueSize"
                                :label-size="14"
                                :label="item.label"
                                :color="item.color"
                            />
                        </div>

                        <div class="continued-detail__divider" />

                        <div class="continued-detail__panel-head continued-detail__panel-head--sub">
                            <span class="continued-detail__panel-title">
                                <i class="continued-detail__diamond" />指标说明
                            </span>
                        </div>
                        <ul class="continued-detail__notes">
                            <li>年度形象进度目标：2026 年计划达到的累计形象进度（AA 列）</li>
                            <li>总体形象进度：截至 6 月的实际累计形象进度（U 列）</li>
                            <li>1-6月完成占年度需完成：（6月实际 - 2025年底）÷（年度目标 - 2025年底），对应 AB 列</li>
                        </ul>
                    </section>
                </div>

                <div class="continued-detail__source">数据来源：{{ detail.source }}</div>
            </div>
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import RingProgress from '../../InvestProjectDetail/RingProgress'
import { buildAdvanceDetail } from '../../advance'
import docBlue from '@/assets/page-one/icon-doc-blue.png'
import docYellow from '@/assets/page-one/icon-doc-yellow.png'

export default {
    name: 'ContinuedProjectDetail',
    components: { ScreenDialog, RingProgress },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        projectId: {
            type: [Number, String],
            default: null
        },
        // continued 续建项目 / toBuilding 促开工转在建
        type: {
            type: String,
            default: 'continued'
        }
    },
    data() {
        return { docBlue, docYellow }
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
            return buildAdvanceDetail(this.projectId, this.type)
        },
        // 结构数量决定圆环尺寸：4 项时收紧，避免超出面板
        ringLayout() {
            if (this.detail.structures.length >= 4) {
                return { size: 86, stroke: 11, valueSize: 20, gap: 10 }
            }
            return { size: 104, stroke: 13, valueSize: 24, gap: 14 }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
