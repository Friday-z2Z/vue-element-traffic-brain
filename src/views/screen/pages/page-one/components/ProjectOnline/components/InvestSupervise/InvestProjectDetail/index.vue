<template>
    <div class="invest-project-detail">
        <ScreenDialog
            :visible.sync="innerVisible"
            :width="1000"
            title="投资进度详情"
            :subtitle="`项目编号 ${detail.code} · 数据更新 ${detail.updated}`"
        >
            <div v-loading="detailStatus === 'loading'" class="invest-project-detail__content">
                <!-- 项目抬头 -->
                <div class="invest-project-detail__project">
                    <div class="invest-project-detail__project-line">
                        <span class="invest-project-detail__name">{{ detail.name }}</span>
                        <span class="invest-project-detail__status" :class="`is-${detail.statusTone}`">{{ detail.status }}</span>
                    </div>
                    <div class="invest-project-detail__meta">
                        <span><label>计划工期：</label>{{ detail.planDuration }}</span>
                        <span><label>路线总长：</label>{{ detail.routeLength === null ? '—' : `${detail.routeLength} 千米` }}</span>
                        <span><label>责任单位：</label>{{ detail.unit }}</span>
                    </div>
                </div>

                <!-- 六项投资指标 -->
                <div class="invest-project-detail__figures">
                    <div v-for="(group, index) in figureGroups" :key="index" class="invest-project-detail__figure-group">
                        <div v-for="item in group" :key="item.key" class="invest-project-detail__figure">
                            <span class="invest-project-detail__figure-label">{{ item.label }}</span>
                            <span class="invest-project-detail__figure-value">{{ item.value }}</span>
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
                                :value="detail.imageProgress"
                                :value-text="detail.imageProgressText"
                                :size="124"
                                :stroke="14"
                                :value-size="28"
                                label="总体形象进度"
                                color="#3d7cf6"
                            />
                        </div>

                        <div class="invest-project-detail__divider" />

                        <div class="invest-project-detail__subhead">
                            <span class="invest-project-detail__subtitle">前置条件</span>
                            <span class="invest-project-detail__panel-note">完成情况</span>
                        </div>
                        <div class="invest-project-detail__bars">
                            <div v-for="item in detail.preconditions" :key="item.key" class="invest-project-detail__bar-row">
                                <span class="invest-project-detail__bar-label">{{ item.label }}</span>
                                <span class="invest-project-detail__bar-value">{{ formatPercent(item.value) }}</span>
                                <span class="invest-project-detail__bar-track">
                                    <i :style="{ width: `${item.width}%` }" />
                                </span>
                            </div>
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
                            <RingProgress
                                v-for="item in detail.structures"
                                :key="item.key"
                                :value="item.value"
                                :value-text="item.valueText"
                                :size="structureSize"
                                :stroke="structureStroke"
                                :value-size="structureValueSize"
                                :label-size="structureLabelSize"
                                :label="item.label"
                                :color="item.color"
                            />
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
                            <span>{{ detail.problem }}</span>
                        </div>
                    </section>
                </div>

                <div class="invest-project-detail__source">
                    总投资 {{ detail.totalInvest }} 亿元 · 数据来源：{{ detail.source }}
                </div>
            </div>
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import RingProgress from './RingProgress'
import { buildInvestProjectDetail } from '../invest'
import { buildApiInvestDetail } from '../detail-adapter'
import projectDetailMixin from '../projectDetailMixin'

export default {
    name: 'InvestProjectDetail',
    components: { ScreenDialog, RingProgress },
    mixins: [projectDetailMixin],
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
            const base = this.remoteProjectDetail
                ? buildApiInvestDetail(this.remoteProjectDetail)
                : buildInvestProjectDetail(this.projectId)
            return {
                ...base,
                name: this.projectName || base.name,
                code: this.projectCode || base.code
            }
        },
        figureGroups() {
            return [this.detail.figures.slice(0, 3), this.detail.figures.slice(3, 6)]
        },
        // 按结构数量分配圆环尺寸：数量少时放大填满面板，数量多时收紧避免拥挤
        structureLayout() {
            const count = this.detail.structures.length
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
    methods: {
        formatPercent(value) {
            return value === null || value === undefined ? '—' : `${Number(value).toFixed(1)}%`
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
