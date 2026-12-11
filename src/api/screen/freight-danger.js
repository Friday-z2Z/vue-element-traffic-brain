import request from '@/utils/request'

// ============================================================
// 物畅其流（page-two）· 危险运输专题接口封装
// 接口文档：《物畅其流货运车船在线专题接口文档》第 1–12 章（危险运输）
// 通用响应约定：code 0 成功；meta.dataState === 'NO_DATA' 表示当前范围无数据
// ============================================================

const BASE = '/v1/freight/topics/danger/cards'

// 危险运输企业总览（首屏：危险运输企业总数；chart：按区县企业分布柱状图）
export function getDangerEnterpriseOverview(params) {
    return request({ url: `${BASE}/enterprises/overview`, method: 'get', params })
}

// 危险运输企业详情（main：月度/年度变化量、Top10 区域饼图、Top10 运力 hbar、明细表定义）
export function getDangerEnterpriseDetail(params) {
    return request({ url: `${BASE}/enterprises/detail`, method: 'get', params })
}

// 危险运输车辆总览（首屏：车辆总数/罐式/厢式；chart：危险品种类运输趟次 hbar）
export function getDangerVehiclesOverview(params) {
    return request({ url: `${BASE}/vehicles/overview`, method: 'get', params })
}

// 危险运输车辆详情（s1 车辆状态；s2 运力使用统计）
export function getDangerVehiclesDetail(params) {
    return request({ url: `${BASE}/vehicles/detail`, method: 'get', params })
}

// 从业人员总览（首屏：从业人数/押运员/驾驶员/安全码绿码率；chart：持证类型占比 pie）
export function getDangerPractitionersOverview(params) {
    return request({ url: `${BASE}/practitioners/overview`, method: 'get', params })
}

// 从业人员详情（main：年龄结构 pie、籍贯 hbar、驾驶员安全码申诉处理率 bar）
export function getDangerPractitionersDetail(params) {
    return request({ url: `${BASE}/practitioners/detail`, method: 'get', params })
}

// 运行状态总览（首屏：2024年运输趟次/危险品种类；chart：近5年运输趟次 line）
export function getDangerOperationsOverview(params) {
    return request({ url: `${BASE}/operations/overview`, method: 'get', params })
}

// 运行状态详情（s1 货运分析；s2 托运方统计；s3 运单分析；s4 一单四状态；s5–s8 派车/装货/卸货/回单）
export function getDangerOperationsDetail(params) {
    return request({ url: `${BASE}/operations/detail`, method: 'get', params })
}

// 流量流向总览（首屏：日均车流量/日均货运量；chart：市域内外流量占比 pie）
export function getDangerFlowsOverview(params) {
    return request({ url: `${BASE}/flows/overview`, method: 'get', params })
}

// 流量流向详情（s1 总览；s2 市内；s3 市外）
export function getDangerFlowsDetail(params) {
    return request({ url: `${BASE}/flows/detail`, method: 'get', params })
}

// 融合分析总览（首屏：四类数据平均一致率/参与校验数据项；rates：四类一致率）
export function getDangerFusionOverview(params) {
    return request({ url: `${BASE}/fusion/overview`, method: 'get', params })
}

// 融合分析详情（s1 企业；s2 从业人员；s3 营运；s4 运输状态）
export function getDangerFusionDetail(params) {
    return request({ url: `${BASE}/fusion/detail`, method: 'get', params })
}
