import request from '@/utils/request'

// ============ 模块总览与共用查询 ============

// 交通应急总览查询（公路+港口汇总，year/month/regionCode 可选）
export function getEmergencyOverview(params) {
    return request({
        url: '/v1/emergency/overview',
        method: 'get',
        params
    })
}

// ============ 公路安全应急 ============

// 公路安全应急总览查询（含 events/warnings/risks/resources 看板及 affectedRoadSectionCount）
export function getRoadEmergencyOverview(params) {
    return request({
        url: '/v1/emergency/road/overview',
        method: 'get',
        params
    })
}

// ============ 港口危货安全 ============

// 港口风险态势总览查询（含 dangerousGoodsEnterpriseCount）
export function getPortRisksOverview(params) {
    return request({
        url: '/v1/emergency/port/risks/overview',
        method: 'get',
        params
    })
}

// 港口作业安全预警总览查询（参数仅支持 year/month/regionCode）
export function getPortWarningsOverview(params) {
    return request({
        url: '/v1/emergency/port/warnings/overview',
        method: 'get',
        params
    })
}

// 港口安全预警动态列表查询（分页，pageSize 最大 100）
export function getPortDynamics(params) {
    return request({
        url: '/v1/emergency/port/dynamics',
        method: 'get',
        params
    })
}

// ============ 应急事件 ============

// 应急事件列表查询（domain: road 公路 / port 港口；分页，pageSize 最大 100）
export function getEmergencyEvents(params) {
    return request({
        url: '/v1/emergency/events',
        method: 'get',
        params
    })
}

// 应急事件详情查询
export function getEmergencyEventDetail(id, params) {
    return request({
        url: `/v1/emergency/events/${id}`,
        method: 'get',
        params
    })
}

// 事件处置记录列表查询（eventId 可选，分页）
export function getEventActions(params) {
    return request({
        url: '/v1/emergency/event-actions',
        method: 'get',
        params
    })
}

// 事件影响设施列表查询（eventId/facilityId 可选，分页）
export function getAffectedAssets(params) {
    return request({
        url: '/v1/emergency/affected-assets',
        method: 'get',
        params
    })
}

// ============ 预警记录 ============

// 预警记录列表查询（domain: road/port/passenger 等；分页，pageSize 最大 100）
export function getEmergencyWarnings(params) {
    return request({
        url: '/v1/emergency/warnings',
        method: 'get',
        params
    })
}

// 预警记录详情查询
export function getEmergencyWarningDetail(id, params) {
    return request({
        url: `/v1/emergency/warnings/${id}`,
        method: 'get',
        params
    })
}

// 预警处置记录列表查询（warningId 可选，分页）
export function getWarningActions(params) {
    return request({
        url: '/v1/emergency/warning-actions',
        method: 'get',
        params
    })
}

// ============ 风险点位 ============

// 风险点位列表查询（domain: road/port；分页，pageSize 最大 100）
export function getEmergencyRisks(params) {
    return request({
        url: '/v1/emergency/risks',
        method: 'get',
        params
    })
}

// 风险点位详情查询
export function getEmergencyRiskDetail(id, params) {
    return request({
        url: `/v1/emergency/risks/${id}`,
        method: 'get',
        params
    })
}

// ============ 应急力量（资源） ============

// 应急力量总览查询（跨类型时数量汇总不生效，需按类型分别查询或读明细）
export function getResourcesOverview(params) {
    return request({
        url: '/v1/emergency/resources/overview',
        method: 'get',
        params
    })
}

// 应急资源列表查询（domain: road/port；type: base/team/equipment/transport/warehouse/expert；分页）
export function getEmergencyResources(params) {
    return request({
        url: '/v1/emergency/resources',
        method: 'get',
        params
    })
}

// 应急资源详情查询
export function getEmergencyResourceDetail(id, params) {
    return request({
        url: `/v1/emergency/resources/${id}`,
        method: 'get',
        params
    })
}
