import request from '@/utils/request'

// ============================================================
// 内畅外联-工程在线-信用监管接口封装
// 接口文档：trans-brain (1).md「内畅外联接口/工程在线」信用监管章节（GET /v1/link/credit/*）
// 命名带 -miss 标注：信用监管接口对接专用，多人协同开发防重名
// 通用参数说明：
// - year       业务年度（integer），可选
// - month      月份（MM 或 YYYY-MM），可选
// - regionCode 地区编码，可选；经 miss-utils getMissRegionCode() 统一注入，当前全域统计传空
// - 分页接口 page 从 1 开始；文档声明 pageSize 最大 100，按约定仍传 999 一次拉全量（冲突已记录）
// ============================================================

// 信用监管总览查询（参评企业数 / 记录数 / 平均评分等汇总指标）
export function getCreditOverview(params) {
    return request({
        url: '/v1/link/credit/overview',
        method: 'get',
        params
    })
}

// 从业单位、从业人员加扣分记录列表查询
// subjectType: enterprise（从业单位）/ practitioner（从业人员）
// adjustmentType: bonus（加分）/ deduction（扣分）
export function getCreditAdjustments(params) {
    return request({
        url: '/v1/link/credit/adjustments',
        method: 'get',
        params
    })
}

// 从业单位、从业人员加扣分记录详情查询（id 为记录标识，使用有效数字编号）
export function getCreditAdjustmentDetail(id, params) {
    return request({
        url: `/v1/link/credit/adjustments/${id}`,
        method: 'get',
        params
    })
}

// 企业信用等级认定列表查询（scheme 评价体系、grade 等级 AA/A/B/C/D、subjectType 对象类型等）
export function getCreditAssessments(params) {
    return request({
        url: '/v1/link/credit/assessments',
        method: 'get',
        params
    })
}

// 信用等级认定详情查询（含加扣分明细 adjustments / 标段评分 sectionScores）
export function getCreditAssessmentDetail(id, params) {
    return request({
        url: `/v1/link/credit/assessments/${id}`,
        method: 'get',
        params
    })
}

// TODO-miss 企业奖励加分申请（后端标注「待实现」，跟踪编号 TODO-CREDIT-REWARD-001，
// 当前响应恒为 501 / MODULE_NOT_IMPLEMENTED，暂不接 UI；后端实现后按下方注释接入）：
// export function applyCreditRewardApplication(data) {
//     return request({
//         url: '/v1/link/credit/reward-applications',
//         method: 'post',
//         data
//     })
// }

// 标段信用评分明细分页查询（指标编码 / 指标名称 / 评价得分 / 实得分 / 认定事项等）
export function getCreditSectionScores(params) {
    return request({
        url: '/v1/link/credit/section-scores',
        method: 'get',
        params
    })
}
