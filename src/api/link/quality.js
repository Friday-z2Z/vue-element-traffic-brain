import request from '@/utils/request'

export function getAttendancePunchesOverview(params) {
    return request({ url: '/v1/link/quality/attendance-punches/overview', method: 'get', params })
}

// 甬路品质总览：履约考勤 / 试验检测 / 质量工单 / 工程管理预警
export function getQualityOverview(params) {
    return request({
        url: '/v1/link/quality/overview',
        method: 'get',
        params
    })
}

// 人员履约打卡总览
export function getAttendanceSummary(params) {
    return request({
        url: '/v1/link/quality/attendance/summary',
        method: 'get',
        params
    })
}

// 人员履约打卡记录列表（分页，page 从 1 开始，pageSize 最大 100）
export function getAttendanceList(params) {
    return request({
        url: '/v1/link/quality/attendances',
        method: 'get',
        params
    })
}

// 试验检测总览（汇总 + 分维度分布 + 趋势）
export function getTestsSummary(params) {
    return request({
        url: '/v1/link/quality/tests/summary',
        method: 'get',
        params
    })
}

// 试验检测记录列表（分页，page 从 1 开始，pageSize 最大 100）
export function getTestsList(params) {
    return request({
        url: '/v1/link/quality/tests',
        method: 'get',
        params
    })
}

// 质量工单总览（汇总 + 分维度分布 + 趋势）
export function getOrdersSummary(params) {
    return request({
        url: '/v1/link/quality/orders/summary',
        method: 'get',
        params
    })
}

// 质量工单记录列表（分页，page 从 1 开始，pageSize 最大 100）
export function getOrdersList(params) {
    return request({
        url: '/v1/link/quality/orders',
        method: 'get',
        params
    })
}

// 工程管理预警总览（汇总 + 分维度分布 + 趋势）
export function getWarningsSummary(params) {
    return request({
        url: '/v1/link/quality/warnings/summary',
        method: 'get',
        params
    })
}

// 工程管理预警记录列表（分页，page 从 1 开始，pageSize 最大 100）
export function getWarningsList(params) {
    return request({
        url: '/v1/link/quality/warnings',
        method: 'get',
        params
    })
}
