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
