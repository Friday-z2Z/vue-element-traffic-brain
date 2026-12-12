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

export function getPassengerActivity(params) {
    return get('/v1/travel/capacity/activity', params)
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

// 驾培企业档案与四类明细（弹窗详情用）。schoolId 为驾培企业记录 id。
export function getDrivingSchoolDetail(id, params) {
    return get(`/v1/travel/driving-schools/${id}`, params)
}

export function getDrivingSchoolVehicles(id, params) {
    return get(`/v1/travel/driving-schools/${id}/vehicles`, params)
}

export function getDrivingSchoolCoaches(id, params) {
    return get(`/v1/travel/driving-schools/${id}/coaches`, params)
}

export function getDrivingSchoolSites(id, params) {
    return get(`/v1/travel/driving-schools/${id}/sites`, params)
}

export function getDrivingSchoolDeclarations(id, params) {
    return get(`/v1/travel/driving-schools/${id}/declarations`, params)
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

export function getRepairVehicleTypesOverview(params) {
    return get('/v1/travel/repair-vehicle-types/overview', params)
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

export function getTravelWarnings(params) {
    return get('/v1/travel/warnings', params)
}

export function getPassengerOverview(params) {
    return get('/v1/travel/passenger/overview', params)
}

// 城市客运量区县分布（含分方式构成）
export function getPassengerUrbanRegions(params) {
    return get('/v1/travel/passenger/urban/regions', params)
}

// 客运站点（道路客运站 type=coach，地图点位+名称搜索）
export function getPassengerStations(params) {
    return get('/v1/travel/passenger/stations', params)
}

// 客运站旅客发送量及上年同期（月度/年度两条线）
export function getStationPassengerTrend(id, params) {
    return get(`/v1/travel/stations/${id}/passenger-trend`, params)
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

// 两客车专题（班线客运 + 旅游包车）
export function getCoachOverview(params) {
    return get('/v1/travel/coach/overview', params)
}

export function getCoachSubjects(params) {
    return get('/v1/travel/coach/subjects', params)
}

export function getCoachSubject(id, params) {
    return get(`/v1/travel/coach/subjects/${id}`, params)
}

export function getCoachSafetyCodesOverview(params) {
    return get('/v1/travel/coach/safety-codes/overview', params)
}

export function getCoachSafetyCodes(params) {
    return get('/v1/travel/coach/safety-codes', params)
}

export function getCoachSafetyCode(id, params) {
    return get(`/v1/travel/coach/safety-codes/${id}`, params)
}

export function getCoachLines(params) {
    return get('/v1/travel/coach/lines', params)
}

export function getCoachLine(id, params) {
    return get(`/v1/travel/coach/lines/${id}`, params)
}

export function getCoachPassengersOverview(params) {
    return get('/v1/travel/coach/passengers/overview', params)
}

export function getCoachReminders(params) {
    return get('/v1/travel/coach/reminders', params)
}

// 公交专题
export function getBusTopicOverview(params) {
    return get('/v1/travel/bus/overview', params)
}

export function getBusSubjects(params) {
    return get('/v1/travel/bus/subjects', params)
}

export function getBusSubject(id, params) {
    return get(`/v1/travel/bus/subjects/${id}`, params)
}

export function getBusIndicatorsOverview(params) {
    return get('/v1/travel/bus/indicators/overview', params)
}

export function getBusIndicators(params) {
    return get('/v1/travel/bus/indicators', params)
}

export function getBusLines(params) {
    return get('/v1/travel/bus/lines', params)
}

export function getBusLine(id, params) {
    return get(`/v1/travel/bus/lines/${id}`, params)
}

export function getBusStations(params) {
    return get('/v1/travel/bus/stations', params)
}

export function getBusStation(id, params) {
    return get(`/v1/travel/bus/stations/${id}`, params)
}

export function getBusVehicles(params) {
    return get('/v1/travel/bus/vehicles', params)
}

export function getBusVehicle(id, params) {
    return get(`/v1/travel/bus/vehicles/${id}`, params)
}

export function getBusVehiclesOverview(params) {
    return get('/v1/travel/bus/vehicles/overview', params)
}

// 轨道交通专题
export function getRailCapacity(params) {
    return get('/v1/travel/rail/capacity', params)
}

export function getRailOperation(params) {
    return get('/v1/travel/rail/operation', params)
}

export function getRailLineFlow(routeId, params) {
    return get(`/v1/travel/rail/lines/${routeId}/flow`, params)
}

export function getRailStationFlow(stationId, params) {
    return get(`/v1/travel/rail/stations/${stationId}/flow`, params)
}

export function getRailStationProfile(stationId, params) {
    return get(`/v1/travel/rail/stations/${stationId}/profile`, params)
}

export function getRailTransferStations(params) {
    return get('/v1/travel/rail/transfer-stations', params)
}

export function getRailOd(params) {
    return get('/v1/travel/rail/od', params)
}

export function getRailTripDistributions(stationId, params) {
    return get(`/v1/travel/rail/stations/${stationId}/trip-distributions`, params)
}

export function getRailSourceStations(params) {
    return get('/v1/travel/rail/source-stations', params)
}

export function getRailTransferPoints(stationId, params) {
    return get(`/v1/travel/rail/stations/${stationId}/transfer-points`, params)
}

export function getRailEnterprises(params) {
    return get('/v1/travel/rail/enterprises', params)
}

export function getRailEnterprise(id, params) {
    return get(`/v1/travel/rail/enterprises/${id}`, params)
}

export function getRailRouteStops(id, params) {
    return get(`/v1/travel/rail/routes/${id}/stops`, params)
}

// 客运船舶专题
export function getShipCapacity(params) {
    return get('/v1/travel/ships/capacity', params)
}

export function getShipEnterprises(params) {
    return get('/v1/travel/ships/enterprises', params)
}

export function getShipEnterprise(id, params) {
    return get(`/v1/travel/ships/enterprises/${id}`, params)
}

export function getShipRoutes(params) {
    return get('/v1/travel/ships/routes', params)
}

export function getShipRoute(id, params) {
    return get(`/v1/travel/ships/routes/${id}`, params)
}

export function getShipRouteStatus(params) {
    return get('/v1/travel/ships/route-status', params)
}

export function getShipFlowOverview(params) {
    return get('/v1/travel/ships/flow-overview', params)
}

export function getShipRouteRanking(params) {
    return get('/v1/travel/ships/routes/ranking', params)
}

export function getShipVehicles(params) {
    return get('/v1/travel/ships/vehicles', params)
}

export function getShipRouteStops(id, params) {
    return get(`/v1/travel/ships/routes/${id}/stops`, params)
}

export const getRentalBikeOverview = params => get('/v1/travel/rental-bikes/overview', params)
export const getRentalBikeMonitors = params => get('/v1/travel/rental-bikes/monitors', params)
export const getRentalBikeEnterprises = params => get('/v1/travel/rental-bikes/enterprises', params)
export const getRentalBikeEnterprise = (id, params) => get(`/v1/travel/rental-bikes/enterprises/${encodeURIComponent(id)}`, params)
