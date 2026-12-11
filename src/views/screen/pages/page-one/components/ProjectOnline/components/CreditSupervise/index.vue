<template>
    <ScreenPanel :fill="true" :body-padding="0">
        <div class="credit-supervise">
            <!-- 返回 -->
            <div class="credit-supervise__header">
                <button
                    type="button"
                    class="credit-supervise__back"
                    :style="{ backgroundImage: `url(${backIcon})` }"
                    aria-label="返回"
                    @click="$emit('back')"
                />
            </div>

            <div class="credit-supervise__body">
                <div class="credit-supervise__scroll">
                    <!-- 宁波信用总览：遮罩只盖卡头以下内容，各卡独立 loading -->
                    <div class="credit-supervise__card">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>{{ overview.title }}</span>
                            </div>
                            <span class="credit-supervise__tag">{{ overview.tag }}</span>
                        </div>
                        <div v-loading="overviewLoading" class="credit-supervise__card-body">
                            <div class="credit-supervise__overview">
                                <div v-for="item in overview.stats" :key="item.label" class="credit-supervise__stat">
                                    <span class="credit-supervise__stat-label">{{ item.label }}</span>
                                    <span :class="['credit-supervise__stat-value', `is-${item.theme}`]">
                                        {{ missText(item.value) }}<em>{{ item.unit }}</em>
                                    </span>
                                </div>
                            </div>
                            <div class="credit-supervise__foot">{{ overview.foot }}</div>
                        </div>
                    </div>

                    <!-- 信用等级 -->
                    <div class="credit-supervise__card">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>信用等级认定记录</span>
                            </div>
                            <a class="credit-supervise__link" @click="openLevel('all')">企业信用等级认定 · 查看列表</a>
                        </div>
                        <div v-loading="gradeLoading" class="credit-supervise__card-body">
                            <div class="credit-supervise__levels">
                                <div
                                    v-for="item in levels"
                                    :key="item.key"
                                    :class="['credit-supervise__level', `is-${item.theme}`]"
                                    role="button"
                                    tabindex="0"
                                    :title="`查看${item.code}档企业清单`"
                                    @click="openLevel(item.key)"
                                    @keyup.enter="openLevel(item.key)"
                                >
                                    <span class="credit-supervise__level-code">{{ item.code }}</span>
                                    <span class="credit-supervise__level-count">{{ missText(item.value) }}<em>{{ item.unit }}</em></span>
                                    <span class="credit-supervise__level-name">{{ item.name }}</span>
                                </div>
                            </div>
                            <div class="credit-supervise__foot">{{ levelFoot }}</div>
                        </div>
                    </div>

                    <!-- 从业单位扣分 -->
                    <div class="credit-supervise__card u-flex-fill-important">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>从业单位扣分</span>
                            </div>
                            <a class="credit-supervise__link">扣分管理 ›</a>
                        </div>
                        <div v-loading="unitDeductionLoading" class="credit-supervise__rows">
                            <div v-for="item in orgDeductions" :key="item.name" class="credit-supervise__row">
                                <div class="credit-supervise__row-head">
                                    <span class="credit-supervise__row-name" :title="item.name">{{ missText(item.name) }}</span>
                                    <span class="credit-supervise__row-right">
                                        <span class="credit-supervise__score is-neg">{{ missText(item.score) }}</span>
                                        <span
                                            :class="['credit-supervise__status', item.status === '已扣分' ? 'is-done' : 'is-pending']"
                                        >{{ missText(item.status) }}</span>
                                    </span>
                                </div>
                                <div class="credit-supervise__row-sub" :title="item.project">{{ missText(item.project) }}</div>
                            </div>
                            <Empty v-if="!orgDeductions.length" auto />
                        </div>
                    </div>

                    <!-- 从业人员扣分 -->
                    <div class="credit-supervise__card u-flex-fill-important">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>从业人员扣分</span>
                            </div>
                            <a class="credit-supervise__link">扣分管理 ›</a>
                        </div>
                        <div v-loading="personDeductionLoading" class="credit-supervise__rows">
                            <div v-for="item in staffDeductions" :key="item.name" class="credit-supervise__row">
                                <div class="credit-supervise__row-head">
                                    <span class="credit-supervise__row-name" :title="item.name">{{ missText(item.name) }}</span>
                                    <span class="credit-supervise__row-right">
                                        <span class="credit-supervise__score is-neg">{{ missText(item.score) }}</span>
                                        <span
                                            :class="['credit-supervise__status', item.status === '已扣分' ? 'is-done' : 'is-pending']"
                                        >{{ missText(item.status) }}</span>
                                    </span>
                                </div>
                                <div class="credit-supervise__row-sub" :title="item.project">{{ missText(item.project) }}</div>
                            </div>
                            <Empty v-if="!staffDeductions.length" auto />
                        </div>
                    </div>

                    <!-- 企业附加分 -->
                    <div class="credit-supervise__card u-flex-fill-important">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>企业附加分</span>
                            </div>
                            <a class="credit-supervise__link">奖励申请 ›</a>
                        </div>
                        <div v-loading="extraLoading" class="credit-supervise__card-body">
                            <template v-if="bonus">
                                <div class="credit-supervise__row">
                                    <div class="credit-supervise__row-head">
                                        <span class="credit-supervise__row-name" :title="bonus.title">{{ missText(bonus.title) }}</span>
                                        <span class="credit-supervise__score is-pos">{{ missText(bonus.score) }}</span>
                                    </div>
                                    <div class="credit-supervise__row-sub">{{ missText(bonus.desc) }}</div>
                                </div>
                                <div class="credit-supervise__foot credit-supervise__foot--dashed">{{ missText(bonus.rule) }}</div>
                            </template>
                            <Empty v-else auto />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 企业信用等级认定 -->
        <LevelDialog :visible.sync="levelVisible" :grade="levelGrade" />
    </ScreenPanel>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import { ScreenPanel } from '@/views/screen/components'
import LevelDialog from './LevelDialog'
import Empty from '@/components/Empty'
import { getCreditOverview, getCreditAdjustments, getCreditAssessments } from '@/api/screen/project-online-credit-miss'
import {
    buildCreditCommonParams,
    getAllCreditPages,
    unwrapCreditData,
    unwrapCreditPage,
    buildSuperviseStats,
    buildCreditLevels,
    buildGradeCounts,
    countBonusEnterprises,
    buildAdjustmentRows,
    buildBonusCard,
    sumDeductionScore,
    SUPERVISE_LEVEL_NAMES,
    SUBJECT_TYPES,
    ADJUSTMENT_TYPES
} from './credit-miss'
import { missText, missPageParams } from '@/views/screen/pages/page-one/components/ProjectOnline/miss-utils'

export default {
    name: 'CreditSupervise',
    components: { ScreenPanel, LevelDialog, Empty },
    data() {
        return {
            backIcon,
            // 各卡独立 loading：遮罩只盖各自卡头以下内容，请求结束后独立关闭
            overviewLoading: true,
            gradeLoading: true,
            unitDeductionLoading: true,
            personDeductionLoading: true,
            extraLoading: true,
            // 设计稿固定文案（非接口数据）：title/tag/foot 固定展示，统计值由接口覆盖
            overview: {
                title: '宁波信用总览',
                tag: '交通工程',
                stats: buildSuperviseStats(null, null, null),
                foot: '口径: 所属地区 · 宁波市（浙江省交通运输信用管理与服务系统 · 扣分管理）'
            },
            // 五档数量：初始 / 无数据（NO_DATA）/ 请求失败时各档显示 '-'
            levels: buildCreditLevels(null, SUPERVISE_LEVEL_NAMES),
            levelFoot: '按公路水运建设市场从业单位信用评价细则评定，等级按半年度认定并公示',
            // 扣分列表：初始 / 无数据 / 请求失败时为空数组，展示空状态
            orgDeductions: [],
            staffDeductions: [],
            // 企业附加分卡片：null 时展示空状态
            bonus: null,
            // 总览卡统计值依赖的四路原始数据（applyOverviewStats 汇总重算）
            overviewData: null,
            orgPage: null,
            staffPage: null,
            bonusPage: null,
            // 企业信用等级认定弹窗
            levelVisible: false,
            levelGrade: 'a'
        }
    },
    created() {
        this.fetchCreditData()
    },
    methods: {
        missText,
        // 打开等级认定弹窗：传档位 key（aa/a/b/c/d）或 all
        openLevel(grade) {
            this.levelGrade = grade
            this.levelVisible = true
        },
        // 总览卡统计值：依赖总览 / 企业加分 / 单位+人员扣分三路数据，任一路返回后重算
        // （某路失败时对应入参为 null，统计位显示 '-'，不影响其他路已返回的值）
        applyOverviewStats() {
            this.overview = {
                ...this.overview,
                stats: buildSuperviseStats(
                    this.overviewData,
                    this.bonusPage && this.bonusPage.hasData ? countBonusEnterprises(this.bonusPage.list) : null,
                    this.orgPage && this.staffPage ? sumDeductionScore(this.orgPage, this.staffPage) : null
                )
            }
        },
        // 信用监管总览 + 加扣分记录（单位/人员扣分、企业加分）+ 企业信用等级认定列表：
        // 各请求独立 then/catch/finally（对应卡片独立 loading）；
        // 无数据（NO_DATA）或请求失败时统计位显示 '-'、扣分列表与附加分卡片展示空状态（不弹 Message）
        fetchCreditData() {
            const params = buildCreditCommonParams()
            const listParams = { ...params, ...missPageParams() }
            // 信用监管总览（卡1 统计值主数据）
            getCreditOverview({ ...params, subjectType: SUBJECT_TYPES.enterprise })
                .then(res => {
                    this.overviewData = unwrapCreditData(res)
                    this.applyOverviewStats()
                })
                .catch(err => {
                    console.warn('[信用监管] 信用监管总览接口请求失败', err)
                    this.overviewData = null
                    this.applyOverviewStats()
                })
                .finally(() => {
                    this.overviewLoading = false
                })
            // 企业信用等级认定列表（卡2 五档数量聚合）
            getAllCreditPages(getCreditAssessments, { ...listParams, subjectType: SUBJECT_TYPES.enterprise })
                .then(res => {
                    const assessmentPage = unwrapCreditPage(res)
                    const gradeCounts = buildGradeCounts(assessmentPage.list)
                    // 五档数量：认定列表无数据时各档 value 置 null，显示 '-'
                    this.levels = buildCreditLevels(assessmentPage.hasData ? gradeCounts : null, SUPERVISE_LEVEL_NAMES)
                })
                .catch(err => {
                    console.warn('[信用监管] 企业信用等级认定接口请求失败', err)
                    this.levels = buildCreditLevels(null, SUPERVISE_LEVEL_NAMES)
                })
                .finally(() => {
                    this.gradeLoading = false
                })
            // 从业单位扣分记录（卡3；scoreChange 升序 = 扣分多的在前）
            getAllCreditPages(getCreditAdjustments, { ...listParams, subjectType: SUBJECT_TYPES.enterprise, adjustmentType: ADJUSTMENT_TYPES.deduction, sortBy: 'scoreChange', sortDirection: 'asc' })
                .then(res => {
                    this.orgPage = unwrapCreditPage(res)
                    this.orgDeductions = buildAdjustmentRows(this.orgPage.list)
                    this.applyOverviewStats()
                })
                .catch(err => {
                    console.warn('[信用监管] 从业单位扣分记录接口请求失败', err)
                    this.orgPage = null
                    this.orgDeductions = []
                    this.applyOverviewStats()
                })
                .finally(() => {
                    this.unitDeductionLoading = false
                })
            // 从业人员扣分记录（卡4）
            getAllCreditPages(getCreditAdjustments, { ...listParams, subjectType: SUBJECT_TYPES.practitioner, adjustmentType: ADJUSTMENT_TYPES.deduction, sortBy: 'scoreChange', sortDirection: 'asc' })
                .then(res => {
                    this.staffPage = unwrapCreditPage(res)
                    this.staffDeductions = buildAdjustmentRows(this.staffPage.list)
                    this.applyOverviewStats()
                })
                .catch(err => {
                    console.warn('[信用监管] 从业人员扣分记录接口请求失败', err)
                    this.staffPage = null
                    this.staffDeductions = []
                    this.applyOverviewStats()
                })
                .finally(() => {
                    this.personDeductionLoading = false
                })
            // 企业加分记录（卡5；加分审定去重企业数 / 企业附加分合计口径）
            getAllCreditPages(getCreditAdjustments, { ...listParams, subjectType: SUBJECT_TYPES.enterprise, adjustmentType: ADJUSTMENT_TYPES.bonus, sortBy: 'recordDate', sortDirection: 'desc' })
                .then(res => {
                    this.bonusPage = unwrapCreditPage(res)
                    // 企业附加分：无加分记录时卡片置 null，展示空状态
                    this.bonus = this.bonusPage.hasData && this.bonusPage.list.length ? buildBonusCard(this.bonusPage.list) : null
                    this.applyOverviewStats()
                })
                .catch(err => {
                    console.warn('[信用监管] 企业加分记录接口请求失败', err)
                    this.bonusPage = null
                    this.bonus = null
                    this.applyOverviewStats()
                })
                .finally(() => {
                    this.extraLoading = false
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
