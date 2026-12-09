import request from '@/utils/request'

// 巡检养护总览查询（含 roadAssessments 路面评定统计、bridgePlans 桥梁检测统计嵌套）
export function getMaintenanceOverview(params) {
    return request({
        url: '/v1/link/maintenance/overview',
        method: 'get',
        params
    })
}

// 道路质量评定总览
export function getRoadAssessmentsOverview(params) {
    return request({
        url: '/v1/link/road-assessments/overview',
        method: 'get',
        params
    })
}

// 桥梁周期检测计划总览
export function getBridgePlansOverview(params) {
    return request({
        url: '/v1/link/bridge-plans/overview',
        method: 'get',
        params
    })
}

// 桥梁周期检测计划明细列表（roadType 过滤，分页 pageSize 最大 100）
export function getBridgePlansList(params) {
    return request({
        url: '/v1/link/bridge-plans',
        method: 'get',
        params
    })
}
