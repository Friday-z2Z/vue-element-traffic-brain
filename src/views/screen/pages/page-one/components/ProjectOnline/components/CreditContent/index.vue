<template>
    <div v-loading="loading" class="credit-content">
        <div class="credit-content__stats">
            <div v-for="item in stats" :key="item.key" class="credit-content__stat">
                <span class="credit-content__stat-label">{{ item.label }}</span>
                <span :class="['credit-content__stat-value', `is-${item.theme}`]">
                    {{ missText(item.value) }}<em>{{ item.unit }}</em>
                </span>
            </div>
        </div>

        <div class="credit-content__levels">
            <div class="credit-content__levels-head">
                <span class="credit-content__levels-title">
                    <i class="credit-content__levels-dot" />企业信用等级认定记录
                </span>
                <span class="credit-content__levels-total">合计 {{ missText(levelTotal) }} 条</span>
            </div>
            <div class="credit-content__levels-list">
                <div v-for="item in levels" :key="item.key" :class="['credit-content__level', `is-${item.theme}`]">
                    <div class="credit-content__level-head">
                        <span class="credit-content__level-code">{{ item.code }}</span>
                        <span class="credit-content__level-name">{{ item.name }}</span>
                    </div>
                    <div class="credit-content__level-value">{{ item.value }}<em>{{ item.unit }}</em></div>
                </div>
                <Empty v-if="!levels.length" auto image-size="36px" style="height: 100px;" />
            </div>
        </div>

        <div class="credit-content__remark">{{ remark }}</div>

        <div class="credit-content__deductions">
            <div v-for="item in deductions" :key="item.key" class="credit-content__deduction">
                <span class="credit-content__deduction-label">{{ item.label }}</span>
                <span :class="['credit-content__deduction-value', `is-${item.theme}`]">{{ missText(item.value) }}</span>{{ item.unit }}
            </div>
        </div>
    </div>
</template>

<script>
import Empty from '@/components/Empty'
import { getCreditOverview, getCreditAdjustments, getCreditAssessments } from '@/api/screen/project-online-credit-miss'
import {
    buildCreditCommonParams,
    getAllCreditPages,
    unwrapCreditData,
    unwrapCreditPage,
    buildCreditStats,
    buildCreditDeductions,
    buildCreditLevels,
    buildGradeCounts,
    sumGradeCounts,
    sumDeductionScore,
    sumPageScore,
    CONTENT_LEVEL_NAMES,
    SUBJECT_TYPES,
    ADJUSTMENT_TYPES
} from '../CreditSupervise/credit-miss'
import { missText, missPageParams } from '@/views/screen/pages/page-one/components/ProjectOnline/miss-utils'

export default {
    name: 'CreditContent',
    components: { Empty },
    data() {
        return {
            // 设计稿固定文案（非接口数据）
            remark: '按公路水运建设市场信用评价规则评定，年度认定并公示',
            // 数据加载中：遮罩盖在骨架之上，请求结束后按数据情况展示内容或空状态
            loading: true,
            // 接口数据：初始 / 无数据（NO_DATA）/ 请求失败时统计位显示 '-'、五档列表展示空状态
            stats: buildCreditStats(null, null, null, null),
            levels: [],
            levelTotal: null,
            deductions: buildCreditDeductions(null, null, null)
        }
    },
    created() {
        this.fetchCreditData()
    },
    methods: {
        missText,
        // 信用监管总览 + 加扣分记录（单位/人员扣分、企业加分）+ 企业信用等级认定列表：
        // 成功后覆盖渲染数据；无数据（NO_DATA）或请求失败时统计位显示 '-'、五档列表展示空状态（不弹 Message）
        fetchCreditData() {
            const params = buildCreditCommonParams()
            const listParams = { ...params, ...missPageParams() }
            Promise.all([
                getCreditOverview({ ...params, subjectType: SUBJECT_TYPES.enterprise }),
                // 从业单位扣分记录（scoreChange 升序 = 扣分多的在前）
                getAllCreditPages(getCreditAdjustments, { ...listParams, subjectType: SUBJECT_TYPES.enterprise, adjustmentType: ADJUSTMENT_TYPES.deduction, sortBy: 'scoreChange', sortDirection: 'asc' }),
                // 从业人员扣分记录
                getAllCreditPages(getCreditAdjustments, { ...listParams, subjectType: SUBJECT_TYPES.practitioner, adjustmentType: ADJUSTMENT_TYPES.deduction, sortBy: 'scoreChange', sortDirection: 'asc' }),
                // 企业加分记录（信用附加分合计口径）
                getAllCreditPages(getCreditAdjustments, { ...listParams, subjectType: SUBJECT_TYPES.enterprise, adjustmentType: ADJUSTMENT_TYPES.bonus }),
                // 企业信用等级认定列表（五档数量聚合）
                getAllCreditPages(getCreditAssessments, { ...listParams, subjectType: SUBJECT_TYPES.enterprise })
            ]).then(([overviewRes, orgRes, staffRes, bonusRes, assessmentRes]) => {
                const overviewData = unwrapCreditData(overviewRes)
                const orgPage = unwrapCreditPage(orgRes)
                const staffPage = unwrapCreditPage(staffRes)
                const bonusPage = unwrapCreditPage(bonusRes)
                const assessmentPage = unwrapCreditPage(assessmentRes)
                const gradeCounts = buildGradeCounts(assessmentPage.list)
                this.stats = buildCreditStats(
                    overviewData,
                    orgPage.total,
                    staffPage.total,
                    sumDeductionScore(orgPage, staffPage)
                )
                // 五档数量：认定列表无数据时置空数组，展示空状态
                this.levels = assessmentPage.hasData ? buildCreditLevels(gradeCounts, CONTENT_LEVEL_NAMES) : []
                this.levelTotal = assessmentPage.hasData ? assessmentPage.total || sumGradeCounts(gradeCounts) : null
                this.deductions = buildCreditDeductions(orgPage.total, staffPage.total, sumPageScore(bonusPage))
            }).catch(err => {
                // 请求失败：整体置空（统计位 '-'、五档列表空状态；大屏场景不弹 Message）
                console.warn('[信用监管] 信用监管总览/加扣分记录/等级认定接口请求失败', err)
                this.stats = buildCreditStats(null, null, null, null)
                this.levels = []
                this.levelTotal = null
                this.deductions = buildCreditDeductions(null, null, null)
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
