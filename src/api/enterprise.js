/**
 * 企业智服接口（接口文档：企业智服接口 / 企业智治码）
 *
 * 统一前缀 /v1/enterprise，网关前缀由 request.js 的 baseURL（/api）拼接，
 * 开发环境经 vue.config.js 代理到 VUE_APP_BASE_API。
 *
 * 所有列表接口共用一套通用查询参数（page/pageSize/keyword/regionCode/regionName/
 * year/month/reportMonth/period/asOfDate/dateFrom/dateTo/enterpriseId/sourceSystem/dataVersion），
 * 这里不在每个函数里重复声明，调用方按需传入即可。
 *
 * 大屏场景统一带 silent: true，避免接口不可用时逐条弹出错误提示（request.js 已支持）。
 */
import request from '@/utils/request'

const SILENT = { silent: true }

/* ------------------------------------------------------------------ 总览 */

// 企业智服总览（profiles / qualifications / warnings / disposals 四组统计）
export function getEnterpriseOverview(params) {
    return request({ url: '/v1/enterprise/overview', method: 'get', params, ...SILENT })
}

/* ------------------------------------------------------------------ 企业档案 */

// 企业智治档案清单
export function getEnterpriseProfiles(params) {
    return request({ url: '/v1/enterprise/profiles', method: 'get', params, ...SILENT })
}

// 企业智治档案详情
export function getEnterpriseProfile(id, params) {
    return request({ url: `/v1/enterprise/profiles/${id}`, method: 'get', params, ...SILENT })
}

/* ------------------------------------------------------------------ 赋码 */

// 企业赋码历史清单
export function getEnterpriseCodes(params) {
    return request({ url: '/v1/enterprise/codes', method: 'get', params, ...SILENT })
}

// 企业码色与区域分布
export function getEnterpriseCodesOverview(params) {
    return request({ url: '/v1/enterprise/codes/overview', method: 'get', params, ...SILENT })
}

/* ------------------------------------------------------------------ 经营资质 */

// 企业经营资质清单
export function getEnterpriseQualifications(params) {
    return request({ url: '/v1/enterprise/qualifications', method: 'get', params, ...SILENT })
}

// 企业资质预警分布
export function getEnterpriseQualificationsOverview(params) {
    return request({ url: '/v1/enterprise/qualifications/overview', method: 'get', params, ...SILENT })
}

/* ------------------------------------------------------------------ 风险预警 */

// 企业风险预警清单
export function getEnterpriseWarnings(params) {
    return request({ url: '/v1/enterprise/warnings', method: 'get', params, ...SILENT })
}

// 企业风险预警详情
export function getEnterpriseWarning(id, params) {
    return request({ url: `/v1/enterprise/warnings/${id}`, method: 'get', params, ...SILENT })
}

// 企业风险预警统计
export function getEnterpriseWarningsOverview(params) {
    return request({ url: '/v1/enterprise/warnings/overview', method: 'get', params, ...SILENT })
}

/* ------------------------------------------------------------------ 靶向处置 */

// 企业预警处置记录清单
export function getEnterpriseDisposals(params) {
    return request({ url: '/v1/enterprise/disposals', method: 'get', params, ...SILENT })
}

// 企业预警处置记录详情
export function getEnterpriseDisposal(id, params) {
    return request({ url: `/v1/enterprise/disposals/${id}`, method: 'get', params, ...SILENT })
}

// 靶向处置统计
export function getEnterpriseDisposalsOverview(params) {
    return request({ url: '/v1/enterprise/disposals/overview', method: 'get', params, ...SILENT })
}

/* ------------------------------------------------------------------ 行政处罚 */

// 行政处罚明细（支持 enterpriseId / warningId 过滤，字段 penaltyNo/penalizedAt/authority/reason/amount）
export function getEnterprisePenalties(params) {
    return request({ url: '/v1/enterprise/penalties', method: 'get', params, ...SILENT })
}

/* ------------------------------------------------------------------ 关联主体 */

// 企业关联主体（relationType：parent / subsidiary / sameLegalRepresentative / sameAddress）
export function getEnterpriseRelations(params) {
    return request({ url: '/v1/enterprise/relations', method: 'get', params, ...SILENT })
}

// 关联关系详情
export function getEnterpriseRelation(id, params) {
    return request({ url: `/v1/enterprise/relations/${id}`, method: 'get', params, ...SILENT })
}

/* ------------------------------------------------ 2026-12-10 后端修复说明新增 */

// 画像抽屉聚合接口：一次返回 profile / warnings / codes / disposals / qualifications /
// penalties / relations / regulatoryEvents / relationCounts / relatedRisks / supervision
export function getEnterpriseProfileDetail(id, params) {
    return request({ url: `/v1/enterprise/profiles/${id}/detail`, method: 'get', params, ...SILENT })
}

// 重点企业清单（按企业去重，红码优先，其次黄码，再按停留天数倒序）
export function getEnterpriseKeyEnterprises(params) {
    return request({ url: '/v1/enterprise/profiles/key-enterprises', method: 'get', params, ...SILENT })
}

// 地图点位（全部有坐标的匹配企业，含档案 id / 经纬度 / 码色）
export function getEnterpriseProfilesMap(params) {
    return request({ url: '/v1/enterprise/profiles/map', method: 'get', params, ...SILENT })
}

// 档案字典：codeType / operatingStatus 编码与中文名映射
export function getEnterpriseProfileDictionaries(params) {
    return request({ url: '/v1/enterprise/profiles/dictionaries', method: 'get', params, ...SILENT })
}

// 近期监管记录时间线（eventType / occurredAt / description / regulatorUnit）
export function getEnterpriseRegulatoryEvents(params) {
    return request({ url: '/v1/enterprise/regulatory-events', method: 'get', params, ...SILENT })
}

// 该类企业的必备证照目录（供解释资质齐全率）
export function getEnterpriseQualificationRequirements(params) {
    return request({ url: '/v1/enterprise/qualification-requirements', method: 'get', params, ...SILENT })
}

// 重点监管名单（人工加入监管的企业）
export function getEnterpriseSupervision(params) {
    return request({ url: '/v1/enterprise/supervision', method: 'get', params, ...SILENT })
}

// 加入重点监管 / 更新原因（JSON 传 dataVersion / operatorName，可传 reason）
export function addEnterpriseSupervision(enterpriseId, data) {
    return request({ url: `/v1/enterprise/enterprises/${enterpriseId}/supervision`, method: 'put', data, ...SILENT })
}

// 移除重点监管
export function removeEnterpriseSupervision(enterpriseId, data) {
    return request({ url: `/v1/enterprise/enterprises/${enterpriseId}/supervision`, method: 'delete', data, ...SILENT })
}

// 预警字典：类型 / 等级 / 状态 / 动作 / 业务分类（qualification / redCode / penaltyFrequency）
export function getEnterpriseWarningsDictionaries(params) {
    return request({ url: '/v1/enterprise/warnings/dictionaries', method: 'get', params, ...SILENT })
}

// 单条处罚明细
export function getEnterprisePenalty(id, params) {
    return request({ url: `/v1/enterprise/penalties/${id}`, method: 'get', params, ...SILENT })
}

// 跨版本处置记录（截至所选 dataVersion）
export function getEnterpriseDisposalsHistory(enterpriseId, params) {
    return request({ url: `/v1/enterprise/enterprises/${enterpriseId}/disposals/history`, method: 'get', params, ...SILENT })
}

// 预警导出（UTF-8 CSV 文件，responseType: blob）
export function exportEnterpriseWarnings(params) {
    return request({
        url: '/v1/enterprise/warnings/export',
        method: 'get',
        params,
        responseType: 'blob',
        ...SILENT
    })
}

// 批量派单（1~100 条；requestId 同一操作重试沿用）
export function batchDispatchEnterpriseWarnings(data) {
    return request({ url: '/v1/enterprise/warnings/batch-dispatch', method: 'post', data, ...SILENT })
}

// 预警单条动作：action = verify / dispatch / feedback / close
export function actEnterpriseWarning(data) {
    return request({ url: '/v1/enterprise/warnings/actions', method: 'post', data, ...SILENT })
}

// 反馈时效分析（从最近一次派单到首次反馈，按预警去重；averageFeedbackHours 单位小时）
export function getEnterpriseFeedbackAnalysis(params) {
    return request({ url: '/v1/enterprise/disposals/feedback-analysis', method: 'get', params, ...SILENT })
}
