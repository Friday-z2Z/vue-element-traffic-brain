<template>
    <div class="to-building-detail-dialog">
        <ScreenDialog
            :visible.sync="innerVisible"
            :width="1000"
            title="促开工转在建详情"
            :subtitle="subtitle"
        >
            <div v-if="detail" class="to-building-detail">
                <!-- 项目抬头 -->
                <div class="to-building-detail__project">
                    <div class="to-building-detail__project-line">
                        <i class="to-building-detail__project-icon" />
                        <span class="to-building-detail__name">{{ missText(detail.name) }}</span>
                        <span class="to-building-detail__tag">促开工转在建</span>
                    </div>
                    <div class="to-building-detail__meta">
                        <span><label>类别：</label>{{ missText(detail.category) }}</span>
                        <span><label>计划工期：</label>{{ missText(detail.planDuration) }}</span>
                        <span><label>路线总长：</label>{{ detail.routeLength == null ? '-' : detail.routeLength + ' 千米' }}</span>
                        <span><label>总投资：</label>{{ detail.totalInvest == null ? '-' : detail.totalInvest + ' 亿元' }}</span>
                        <span><label>责任单位：</label>{{ missText(detail.unit) }}</span>
                    </div>
                </div>

                <!-- 三项指标 -->
                <div class="to-building-detail__stats">
                    <div
                        v-for="card in detail.statCards"
                        :key="card.key"
                        class="to-building-detail__stat"
                        :class="{ 'is-orange': card.tone === 'orange' }"
                    >
                        <img class="to-building-detail__stat-icon" :src="card.tone === 'orange' ? docYellow : docBlue" alt="">
                        <span class="to-building-detail__stat-text">
                            <span class="to-building-detail__stat-label">{{ card.label }}</span>
                            <strong class="to-building-detail__stat-value">{{ missText(card.value) }}</strong>
                        </span>
                    </div>
                </div>

                <!-- 左栏：形象进度 / 前置条件；右栏：结构进度 / 投资完成情况 -->
                <div class="to-building-detail__board">
                    <div class="to-building-detail__col">
                        <section class="to-building-detail__panel">
                            <div class="to-building-detail__panel-head">
                                <span class="to-building-detail__panel-title">
                                    <i class="to-building-detail__diamond" />形象进度
                                </span>
                                <span class="to-building-detail__panel-note">目标 vs 实际</span>
                            </div>
                            <div class="to-building-detail__rows">
                                <div v-for="row in detail.imageRows" :key="row.key" class="to-building-detail__row">
                                    <span class="to-building-detail__row-label">{{ row.label }}</span>
                                    <span class="to-building-detail__row-track">
                                        <i :style="{ width: `${Math.min(row.value, 100)}%` }" />
                                    </span>
                                    <span class="to-building-detail__row-value">{{ row.value == null ? '-' : row.value + '%' }}</span>
                                </div>
                            </div>
                        </section>

                        <section class="to-building-detail__panel to-building-detail__panel--cond">
                            <div class="to-building-detail__panel-head">
                                <span class="to-building-detail__panel-title">
                                    <i class="to-building-detail__diamond" />前置条件
                                </span>
                                <span class="to-building-detail__panel-note">二季度目标 → 6月实际</span>
                            </div>
                            <div class="to-building-detail__rows">
                                <div v-for="item in detail.preconditions" :key="item.key" class="to-building-detail__row">
                                    <span class="to-building-detail__row-label">{{ missText(item.label) }}</span>
                                    <span class="to-building-detail__row-track is-green">
                                        <i :style="{ width: `${Math.min(item.actual, 100)}%` }" />
                                    </span>
                                    <span class="to-building-detail__row-value">{{ condText(item) }}</span>
                                </div>
                                <Empty v-if="!detail.preconditions.length" auto />
                            </div>
                        </section>
                    </div>

                    <!-- 右侧为一块整体面板：结构进度 + 投资完成情况 -->
                    <section class="to-building-detail__panel to-building-detail__panel--right">
                        <div class="to-building-detail__panel-head">
                            <span class="to-building-detail__panel-title">
                                <i class="to-building-detail__diamond" />主要工程结构进度
                            </span>
                            <span class="to-building-detail__panel-notes">
                                <span class="to-building-detail__panel-note">6月实际</span>
                                <span class="to-building-detail__panel-note is-target">二季度目标</span>
                            </span>
                        </div>
                        <div class="to-building-detail__structures">
                            <div v-for="item in detail.structures" :key="item.key" class="to-building-detail__structure-row">
                                <span class="to-building-detail__structure-label">{{ missText(item.label) }}</span>
                                <span class="to-building-detail__structure-track">
                                    <i :style="{ width: `${item.width}%` }" />
                                </span>
                                <span class="to-building-detail__structure-value">{{ item.value == null ? '-' : item.value + '%' }}</span>
                                <span class="to-building-detail__structure-target">目标 {{ item.target == null ? '-' : item.target + '%' }}</span>
                            </div>
                            <Empty v-if="!detail.structures.length" auto />
                        </div>

                        <div class="to-building-detail__divider" />

                        <div class="to-building-detail__panel-head">
                            <span class="to-building-detail__panel-title">
                                <i class="to-building-detail__diamond" />投资完成情况
                            </span>
                        </div>
                        <div class="to-building-detail__invest">
                            <div v-for="row in detail.investmentRows" :key="row.key" class="to-building-detail__invest-row">
                                <span class="to-building-detail__invest-label">{{ row.label }}</span>
                                <span
                                    class="to-building-detail__invest-value"
                                    :class="{ 'is-strong': row.strong, 'is-highlight': row.highlight }"
                                >{{ missText(row.value) }}</span>
                            </div>
                        </div>
                    </section>
                </div>

                <div class="to-building-detail__footer">
                    <span>存在问题：</span>
                    <span class="to-building-detail__footer-problem">{{ missText(detail.problem) }}</span>
                    <i class="to-building-detail__footer-dot" />
                    <span>数据来源：{{ missText(detail.source) }}</span>
                </div>
            </div>
            <Empty v-else v-loading="loading" auto />
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Empty from '@/components/Empty'
import { missText } from '../../../../miss-utils'
import docBlue from '@/assets/page-one/icon-doc-blue.png'
import docYellow from '@/assets/page-one/icon-doc-yellow.png'
import { getProjectDetail, getProjectComponents } from '@/api/screen/project-online-progress-miss'
import { missBaseParams, missPageParams, missPickData, missPickList, mapToBuildingDetail } from '../../../../progress-miss'

export default {
    name: 'ToBuildingProjectDetail',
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
            docBlue,
            docYellow,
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
            return `促开工转在建 · 数据来源：${missText(this.detail ? this.detail.source : null)}`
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
                this.fetchedDetail = detailData ? mapToBuildingDetail(detailData, missPickList(compRes)) : null
            }).finally(() => {
                this.loading = false
            })
        },
        // 前置条件「二季度目标 → 6月实际」文案，缺失段用 '-' 占位
        condText(item) {
            const target = item.target == null ? '-' : `${item.target}%`
            const actual = item.actual == null ? '-' : `${item.actual}%`
            return `${target} → ${actual}`
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
