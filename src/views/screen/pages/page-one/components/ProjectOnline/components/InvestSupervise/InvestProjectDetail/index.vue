<template>
    <div class="invest-project-detail">
        <ScreenDialog
            :visible.sync="innerVisible"
            :width="1000"
            title="投资进度详情"
            :subtitle="subtitle"
        >
            <div v-if="detail" class="invest-project-detail__content">
                <!-- 项目抬头 -->
                <div class="invest-project-detail__project">
                    <div class="invest-project-detail__project-line">
                        <span class="invest-project-detail__name">{{ missText(detail.name) }}</span>
                        <span v-if="detail.status" class="invest-project-detail__status" :class="`is-${detail.statusTone}`">{{ detail.status }}</span>
                        <span v-else>-</span>
                    </div>
                    <div class="invest-project-detail__meta">
                        <span><label>计划工期：</label>{{ missText(detail.planDuration) }}</span>
                        <span><label>路线总长：</label>{{ detail.routeLength == null ? '-' : detail.routeLength + ' 千米' }}</span>
                        <span><label>责任单位：</label>{{ missText(detail.unit) }}</span>
                    </div>
                </div>

                <!-- 六项投资指标 -->
                <div class="invest-project-detail__figures">
                    <div v-for="(group, index) in figureGroups" :key="index" class="invest-project-detail__figure-group">
                        <div v-for="item in group" :key="item.key" class="invest-project-detail__figure">
                            <span class="invest-project-detail__figure-label">{{ item.label }}</span>
                            <span class="invest-project-detail__figure-value">{{ missText(item.value) }}</span>
                        </div>
                    </div>
                </div>

                <!-- 形象进度 / 主要工程结构进度 -->
                <div class="invest-project-detail__board">
                    <section class="invest-project-detail__panel">
                        <div class="invest-project-detail__panel-head">
                            <span class="invest-project-detail__panel-title">形象进度</span>
                            <span class="invest-project-detail__panel-note">总体形象进度</span>
                        </div>

                        <div class="invest-project-detail__ring-area">
                            <RingProgress
                                v-if="detail.imageProgress != null"
                                :value="detail.imageProgress"
                                :size="124"
                                :stroke="14"
                                :value-size="28"
                                label="总体形象进度"
                                color="#3d7cf6"
                            />
                            <Empty v-else auto />
                        </div>

                        <div class="invest-project-detail__divider" />

                        <div class="invest-project-detail__subhead">
                            <span class="invest-project-detail__subtitle">前置条件</span>
                            <span class="invest-project-detail__panel-note">完成情况</span>
                        </div>
                        <div class="invest-project-detail__bars">
                            <div v-for="item in detail.preconditions" :key="item.key" class="invest-project-detail__bar-row">
                                <span class="invest-project-detail__bar-label">{{ missText(item.label) }}</span>
                                <span class="invest-project-detail__bar-value">{{ item.value == null ? '-' : item.value.toFixed(1) + '%' }}</span>
                                <span class="invest-project-detail__bar-track">
                                    <i :style="{ width: `${item.width}%` }" />
                                </span>
                            </div>
                            <Empty v-if="!detail.preconditions.length" auto icon-hide />
                        </div>
                    </section>

                    <section class="invest-project-detail__panel">
                        <div class="invest-project-detail__panel-head">
                            <span class="invest-project-detail__panel-title">主要工程结构进度</span>
                            <span class="invest-project-detail__panel-note">单位：%</span>
                        </div>

                        <div
                            class="invest-project-detail__ring-area invest-project-detail__ring-area--row"
                            :style="ringAreaStyle"
                        >
                            <template v-if="detail.structures.length">
                                <RingProgress
                                    v-for="item in detail.structures"
                                    :key="item.key"
                                    :value="item.value"
                                    :size="structureSize"
                                    :stroke="structureStroke"
                                    :value-size="structureValueSize"
                                    :label-size="structureLabelSize"
                                    :label="item.label"
                                    :color="item.color"
                                />
                            </template>
                            <Empty v-else auto />
                        </div>

                        <div class="invest-project-detail__divider" />

                        <div class="invest-project-detail__subhead">
                            <span class="invest-project-detail__subtitle">存在问题</span>
                        </div>
                        <div class="invest-project-detail__warning" :title="detail.problem">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path d="M8 2.4 15 14H1L8 2.4Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
                                <path d="M8 6.3v3.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
                                <circle cx="8" cy="11.7" r="0.8" fill="currentColor" />
                            </svg>
                            <span>{{ missText(detail.problem) }}</span>
                        </div>
                    </section>
                </div>

                <div class="invest-project-detail__source">
                    总投资 {{ detail.totalInvest == null ? '-' : detail.totalInvest + ' 亿元' }} · 数据来源：{{ missText(detail.source) }}
                </div>
            </div>
            <Empty v-else v-loading="loading" auto />
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import RingProgress from './RingProgress'
import Empty from '@/components/Empty'
import { missText } from '../../../miss-utils'
import { getProjectDetail, getProjectComponents } from '@/api/screen/project-online-progress-miss'
import { missBaseParams, missPageParams, missPickData, missPickList, mapInvestProjectDetail } from '../../../progress-miss'

export default {
    name: 'InvestProjectDetail',
    components: { ScreenDialog, RingProgress, Empty },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        projectId: {
            type: [Number, String],
            default: null
        },
        // 地图/搜索入口传入的点击项目名称与编码，用于弹窗抬头展示（指标仍取匹配到的台账项目）
        projectName: {
            type: String,
            default: ''
        },
        projectCode: {
            type: String,
            default: ''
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
        detail() {
            const base = this.fetchedDetail
            if (!base) return null
            return {
                ...base,
                // 抬头与点击项目保持一致：地图/搜索入口的名称、编码优先
                name: this.projectName || base.name,
                code: this.projectCode || base.code
            }
        },
        subtitle() {
            const d = this.detail
            if (!d) return ''
            return `项目编号 ${missText(d.code)} · 数据更新 ${missText(d.updated)}`
        },
        figureGroups() {
            const figures = (this.detail && this.detail.figures) || []
            return [figures.slice(0, 3), figures.slice(3, 6)]
        },
        // 按结构数量分配圆环尺寸：数量少时放大填满面板，数量多时收紧避免拥挤
        structureLayout() {
            const count = this.detail ? this.detail.structures.length : 0
            if (count >= 4) return { size: 82, stroke: 11, valueSize: 19, labelSize: 11, gap: 20 }
            if (count === 3) return { size: 106, stroke: 13, valueSize: 23, labelSize: 12, gap: 14 }
            return { size: 124, stroke: 14, valueSize: 26, labelSize: 12, gap: 30 }
        },
        structureSize() {
            return this.structureLayout.size
        },
        structureStroke() {
            return this.structureLayout.stroke
        },
        structureValueSize() {
            return this.structureLayout.valueSize
        },
        structureLabelSize() {
            return this.structureLayout.labelSize
        },
        ringAreaStyle() {
            return { gap: `${this.structureLayout.gap}px` }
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
        // 项目详情（接口5）；结构/前置条件为空时用接口8（结构进度、征地迁改）兜底
        fetchDetail() {
            if (!this.projectId) return
            this.loading = true
            Promise.all([
                getProjectDetail(this.projectId, missBaseParams()).catch(err => {
                    console.warn('[项目进度监管] 项目详情接口请求失败', err)
                    return null
                }),
                getProjectComponents({ ...missBaseParams(), projectId: this.projectId, ...missPageParams() }).catch(err => {
                    console.warn('[项目进度监管] 项目结构进度接口请求失败', err)
                    return null
                })
            ]).then(([detailRes, compRes]) => {
                // 详情请求失败 / NO_DATA 时置 null，弹窗主体显示空状态
                const detailData = missPickData(detailRes)
                this.fetchedDetail = detailData ? mapInvestProjectDetail(detailData, missPickList(compRes)) : null
            }).finally(() => {
                this.loading = false
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
