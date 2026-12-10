import request from '@/utils/request'

// 人享其行。接口文档：默认模块.openapi (1).json
// 空结果表示该版本没有记录，页面不回填演示值。null 不是 0。
// 百分比字段已经是百分数，页面不再乘 100。金额和数量按字段单位展示。

const get = (url, params) => request({
    url,
    method: 'get',
    params,
    silent: true
})

export function getTravelOverview(params) {
    return get('/v1/travel/overview', params)
}

export function getStationsOverview(params) {
    return get('/v1/travel/stations/overview', params)
}

export function getStations(params) {
    return get('/v1/travel/stations', params)
}

export function getBusArrivals(params) {
    return get('/v1/travel/bus/arrivals', params)
}

export function getBusRoutes(params) {
    return get('/v1/travel/bus/routes', params)
}

export function getBusRouteStops(id, params) {
    return get(`/v1/travel/bus/routes/${id}/stops`, params)
}

export function getDrivingSchoolsOverview(params) {
    return get('/v1/travel/driving-schools/overview', params)
}

export function getDrivingEvaluations(params) {
    return get('/v1/travel/driving-evaluations', params)
}

export function getDrivingDeclarations(params) {
    return get('/v1/travel/driving-declarations/summary', params)
}

export function getRepairEnterprisesOverview(params) {
    return get('/v1/travel/repair-enterprises/overview', params)
}

export function getRepairEvaluationsOverview(params) {
    return get('/v1/travel/repair-evaluations/overview', params)
}

export function getRepairPractitionersOverview(params) {
    return get('/v1/travel/repair-practitioners/overview', params)
}

export function getRepairWasteOverview(params) {
    return get('/v1/travel/repair-waste/overview', params)
}

export function getTravelCapacityOverview(params) {
    return get('/v1/travel/capacity/overview', params)
}

export function getTravelCapacitySubjects(params) {
    return get('/v1/travel/capacity/subjects', params)
}

export function getTravelMapFeatures(params) {
    return get('/v1/travel/map/features', params)
}

export function getTravelWarningsOverview(params) {
    return get('/v1/travel/warnings/overview', params)
}

export function getPassengerOverview(params) {
    return get('/v1/travel/passenger/overview', params)
}

export function getHolidays(params) {
    return get('/v1/travel/holidays', params)
}

export function getHolidayFlowsOverview(params) {
    return get('/v1/travel/passenger/holiday-flows', params)
}

export function getHolidayRecords(params) {
    return get('/v1/travel/passenger/holiday-records', params)
}
