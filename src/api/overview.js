import request from '@/utils/request'

// 总览-隧道列表（两级结构：左侧隧道切换，areas 为该隧道下停车带卡片列表；
export function getCockpitTunnels(params) {
    return request({
        url: '/cockpit/tunnels',
        method: 'get',
        params
    })
}

// 总览-车型统计数据（tunnelId/areaId 可选，为空表示全站）
export function getCockpitStats(params) {
    return request({
        url: '/cockpit/stats',
        method: 'get',
        params
    })
}

// 总览-最新事件列表（limit 默认 10）
export function getCockpitEvents(params) {
    return request({
        url: '/cockpit/events',
        method: 'get',
        params
    })
}

// 总览-驻留事件排行（limit 默认 10）
export function getCockpitRanking(params) {
    return request({
        url: '/cockpit/ranking',
        method: 'get',
        params
    })
}

// 停车带-驻留事件趋势（近7天按日）
export function getCockTrendByAreaId(areaId) {
    return request({
        url: `/cockpit/area/${areaId}/trend`,
        method: 'get'
    })
}

// 停车带-事件列表（临时驻留+其它事件合并，红进行中/绿已结束）
export function getCockEventsByAreaId(areaId) {
    return request({
        url: `/cockpit/area/${areaId}/events`,
        method: 'get'
    })
}

// 停车带-车位占用（假数据占位）
export function getCockSpotsByAreaId(areaId) {
    return request({
        url: `/cockpit/area/${areaId}/spots`,
        method: 'get'
    })
}

// 总览-隧道摄像机（随机/固定查询）：只传 tunnelId 时随机返回该隧道一个在线停车区的摄像机；
// tunnelId + areaId 同时传入时固定查询该停车区
export function getCameraOverview(params) {
    return request({
        url: '/biz/camera/overview',
        method: 'get',
        params
    })
}

// 停车带-智能机柜数据（假数据占位）
export function getCockCabinetByAreaId(areaId) {
    return request({
        url: `/cockpit/area/${areaId}/cabinet`,
        method: 'get'
    })
}

// 图表统计：时段占比 / 车型占比 / 时长分布 / 事件趋势
export function getEventRecordStats(params) {
    return request({
        url: '/event/record/stats',
        method: 'get',
        params
    })
}
