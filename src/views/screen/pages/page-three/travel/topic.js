import Vue from 'vue'
import {
    getBusIndicators,
    getBusIndicatorsOverview,
    getBusLines,
    getBusStation,
    getBusStations,
    getBusSubject,
    getBusSubjects,
    getBusTopicOverview,
    getBusVehicle,
    getBusVehicles,
    getBusVehiclesOverview,
    getCoachLine,
    getCoachLines,
    getCoachOverview,
    getCoachPassengersOverview,
    getCoachReminders,
    getCoachSafetyCode,
    getCoachSafetyCodes,
    getCoachSafetyCodesOverview,
    getCoachSubject,
    getCoachSubjects,
    getRailCapacity,
    getRailEnterprise,
    getRailEnterprises,
    getRailLineFlow,
    getRailOd,
    getRailOperation,
    getRailRouteStops,
    getRailStationFlow,
    getRailStationProfile,
    getRailTransferPoints,
    getRailTransferStations,
    getShipCapacity,
    getShipEnterprise,
    getShipEnterprises,
    getShipFlowOverview,
    getShipRoute,
    getShipRouteRanking,
    getShipRoutes,
    getShipRouteStatus,
    getShipVehicles
} from '@/api/screen/travel'
import { getTopicObjects } from '@/api/screen/travel-topics'

const emptyTopicState = () => ({
    coach: {
        overview: null,
        subjects: [],
        safetyOverview: null,
        safetyCodes: [],
        lines: [],
        passengerOverview: null,
        reminders: null,
        // 清单未给出两客车辆定位接口，先保留空数据占位
        vehicles: []
    },
    bus: {
        overview: null,
        subjects: [],
        indicatorsOverview: null,
        indicators: [],
        lines: [],
        stations: [],
        vehicles: [],
        vehiclesOverview: null,
        activeStation: null,
        activeVehicle: null
    },
    rail: {
        capacity: null,
        operation: null,
        lines: [],
        transferStations: [],
        od: [],
        enterprises: []
    },
    ship: {
        capacity: null,
        enterprises: [],
        routes: [],
        routeStatus: null,
        flowOverview: null,
        ranking: [],
        vehicles: []
    }
})

export const topicState = Vue.observable(emptyTopicState())

const loaded = {}
const listeners = []

export function onTopicChange(handler) {
    if (typeof handler === 'function' && listeners.indexOf(handler) < 0) listeners.push(handler)
    return () => {
        const index = listeners.indexOf(handler)
        if (index >= 0) listeners.splice(index, 1)
    }
}

function notify() {
    listeners.slice().forEach(handler => {
        try {
            handler()
        } catch (e) {
            console.warn('[专题数据] 变更通知失败', e)
        }
    })
}

function board(res) {
    if (!res || !res.data) return null
    if ((res.meta && res.meta.dataState === 'NO_DATA') || res.data.dataState === 'NO_DATA') return null
    return res.data
}

async function safeRequest(request, fallback = null) {
    try {
        return await request()
    } catch (e) {
        console.warn('[专题数据] 接口请求失败', e)
        return fallback
    }
}

async function fetchAll(request, params) {
    const rows = []
    let page = 1
    let total = Infinity
    while (rows.length < total && page <= 20) {
        const data = board(await request({ ...params, page, pageSize: 100 }))
        const list = data && Array.isArray(data.list) ? data.list : []
        total = data && data.total !== undefined ? Number(data.total) || 0 : 0
        rows.push(...list)
        if (!list.length) break
        page += 1
    }
    return rows
}

const pending = {}

export function loadTopicData(key, force = false) {
    if (!topicState[key]) return Promise.resolve()
    if (loaded[key] && !force) return Promise.resolve()
    if (pending[key]) return pending[key]
    pending[key] = loadTopicDataInternal(key).finally(() => {
        delete pending[key]
    })
    return pending[key]
}

async function loadTopicDataInternal(key) {
    if (key === 'coach') {
        const [overview, subjects, safetyOverview, safetyCodes, lines, passengerOverview, reminders, vehicleObjects] = await Promise.all([
            safeRequest(() => getCoachOverview(), null),
            safeRequest(() => fetchAll(getCoachSubjects, {}), []),
            safeRequest(() => getCoachSafetyCodesOverview(), null),
            safeRequest(() => fetchAll(getCoachSafetyCodes, {}), []),
            safeRequest(() => fetchAll(getCoachLines, {}), []),
            safeRequest(() => getCoachPassengersOverview(), null),
            safeRequest(() => getCoachReminders({ level: 'high' }), null),
            safeRequest(() => fetchAll(getTopicObjects, { topic: 'coach', kind: 'vehicle' }), [])
        ])
        const subjectVehicles = subjects.filter(row => {
            const type = String(row.subjectType || row.type || '').toLowerCase()
            const lng = row.lng !== undefined ? row.lng : row.longitude
            const lat = row.lat !== undefined ? row.lat : row.latitude
            return type === 'vehicle' && lng !== undefined && lng !== null && lng !== '' && lat !== undefined && lat !== null && lat !== ''
        })
        const objectVehicles = vehicleObjects.map(row => ({
            ...row,
            plateNo: row.plateNo || row.name,
            vehicleType: row.vehicleType || 'scheduled',
            status: row.status || row.operatingStatus || '在线'
        }))
        const coachVehicles = [...objectVehicles, ...subjectVehicles]
        Object.assign(topicState.coach, {
            overview: board(overview),
            subjects,
            vehicles: coachVehicles,
            safetyOverview: board(safetyOverview),
            safetyCodes,
            lines,
            passengerOverview: board(passengerOverview),
            reminders: board(reminders)
        })
    } else if (key === 'bus') {
        const [overview, subjects, indicatorsOverview, indicators, lines, stations, vehicles, vehiclesOverview] = await Promise.all([
            safeRequest(() => getBusTopicOverview(), null),
            safeRequest(() => fetchAll(getBusSubjects, {}), []),
            safeRequest(() => getBusIndicatorsOverview(), null),
            safeRequest(() => fetchAll(getBusIndicators, {}), []),
            safeRequest(() => fetchAll(getBusLines, {}), []),
            safeRequest(() => fetchAll(getBusStations, {}), []),
            safeRequest(() => fetchAll(getBusVehicles, { vehicleType: 'bus' }), []),
            safeRequest(() => getBusVehiclesOverview({ vehicleType: 'bus' }), null)
        ])
        Object.assign(topicState.bus, {
            overview: board(overview),
            subjects,
            indicatorsOverview: board(indicatorsOverview),
            indicators,
            lines,
            stations,
            vehicles,
            vehiclesOverview: board(vehiclesOverview)
        })
    } else if (key === 'rail') {
        const [capacity, operation, transferStations, od, enterprises] = await Promise.all([
            safeRequest(() => getRailCapacity(), null),
            safeRequest(() => getRailOperation(), null),
            safeRequest(() => getRailTransferStations(), []),
            safeRequest(() => getRailOd(), []),
            safeRequest(() => fetchAll(getRailEnterprises, {}), [])
        ])
        Object.assign(topicState.rail, {
            capacity: board(capacity),
            operation: board(operation),
            transferStations: Array.isArray(transferStations) ? transferStations : [],
            od: Array.isArray(od) ? od : [],
            enterprises
        })
    } else if (key === 'ship') {
        const [capacity, enterprises, routes, routeStatus, flowOverview, ranking, vehicles] = await Promise.all([
            safeRequest(() => getShipCapacity(), null),
            safeRequest(() => fetchAll(getShipEnterprises, {}), []),
            safeRequest(() => getShipRoutes(), null),
            safeRequest(() => getShipRouteStatus(), null),
            safeRequest(() => getShipFlowOverview({ grain: 'day' }), null),
            safeRequest(() => getShipRouteRanking(), null),
            safeRequest(() => getShipVehicles(), null)
        ])
        // routes/ranking/vehicles 接口的 data 直接是数组，同样要经 board 拆响应包装
        const routeRows = board(routes)
        const rankingRows = board(ranking)
        const vehicleRows = board(vehicles)
        Object.assign(topicState.ship, {
            capacity: board(capacity),
            enterprises,
            routes: Array.isArray(routeRows) ? routeRows : [],
            routeStatus: board(routeStatus),
            flowOverview: board(flowOverview),
            ranking: Array.isArray(rankingRows) ? rankingRows : [],
            vehicles: Array.isArray(vehicleRows) ? vehicleRows : []
        })
    }
    loaded[key] = true
    notify()
}

// ── 轨道交通：按线路/站点/日期动态取数 ──
export async function loadRailLineFlow(routeId, params) {
    if (!routeId) return null
    return board(await safeRequest(() => getRailLineFlow(routeId, params)))
}

export async function loadRailStationFlow(stationId, params) {
    if (!stationId) return null
    return board(await safeRequest(() => getRailStationFlow(stationId, params)))
}

export async function loadRailStationProfile(stationId) {
    if (!stationId) return null
    return board(await safeRequest(() => getRailStationProfile(stationId)))
}

export async function loadRailTransferPoints(stationId, params) {
    if (!stationId) return null
    return board(await safeRequest(() => getRailTransferPoints(stationId, params)))
}

export async function loadRailRouteStops(routeId) {
    if (!routeId) return []
    return fetchAll((params) => getRailRouteStops(routeId, params), {}).catch(() => [])
}

export async function loadRailEnterpriseDetail(id) {
    if (!id) return null
    return board(await safeRequest(() => getRailEnterprise(id)))
}

// ── 客运船舶：按企业与日期动态取数 ──
export async function loadShipEnterpriseDetail(id) {
    if (!id) return null
    return board(await safeRequest(() => getShipEnterprise(id)))
}

export async function loadShipRouteDetail(id) {
    if (!id) return null
    return board(await safeRequest(() => getShipRoute(id)))
}

export async function loadShipFlowOverview(params) {
    return board(await safeRequest(() => getShipFlowOverview(params)))
}

export async function loadBusDetail(type, id) {
    if (!id) return null
    const request = type === 'station' ? getBusStation : getBusVehicle
    const data = board(await safeRequest(() => request(id)))
    return data
}

export async function loadBusSubjectDetail(id) {
    if (!id) return null
    return board(await safeRequest(() => getBusSubject(id)))
}

export async function loadCoachSubjectDetail(id) {
    if (!id) return null
    return board(await safeRequest(() => getCoachSubject(id)))
}

export async function loadCoachSafetyDetail(id) {
    if (!id) return null
    return board(await safeRequest(() => getCoachSafetyCode(id)))
}

export async function loadCoachLineDetail(id) {
    if (!id) return null
    return board(await safeRequest(() => getCoachLine(id)))
}

export function display(value, fallback = '-') {
    if (value === null || value === undefined || value === '') return fallback
    const num = Number(value)
    if (!Number.isNaN(num) && typeof value !== 'boolean') {
        return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
    }
    return String(value)
}

export function numeric(value, fallback = 0) {
    if (value === null || value === undefined || value === '') return fallback
    const num = Number(value)
    return Number.isNaN(num) ? fallback : num
}

export function listOf(boardData, key = 'list') {
    const source = boardData && boardData[key]
    if (Array.isArray(source)) return source
    if (source && Array.isArray(source.list)) return source.list
    return []
}

export function distributionOf(boardData, key) {
    const group = boardData && boardData.distribution && boardData.distribution[key]
    return Array.isArray(group) ? group : []
}

export function countSubjects(subjectType) {
    return topicState.bus.subjects.filter(row => (row.subjectType || row.type) === subjectType).length
}

const normalize = value => String(value || '').replace(/\s|%|（.*?）|\(.*?\)/g, '').toLowerCase()

export function indicatorValue(labels, fallback = '-') {
    const keys = labels.map(normalize).filter(Boolean)
    const rows = topicState.bus.indicators || []
    const matched = rows.filter(item => {
        const candidates = [item.indicatorCode, item.indicatorName, item.name, item.label, item.metric]
        return candidates.some(candidate => keys.indexOf(normalize(candidate)) >= 0)
    })
    if (!matched.length) return { value: fallback, unit: '' }
    // 同一指标存在多区县/多日快照时取算术平均，与全大屏口径一致
    const first = matched[0]
    const values = matched
        .map(row => Number(row.indicatorValue !== undefined ? row.indicatorValue : row.value))
        .filter(value => !Number.isNaN(value))
    if (!values.length) return { value: fallback, unit: first.unit || '' }
    const avg = values.reduce((sum, value) => sum + value, 0) / values.length
    return { value: display(Math.round(avg * 100) / 100), unit: first.unit || '' }
}

function coordinate(row) {
    const lng = row.lng !== undefined ? row.lng : row.longitude
    const lat = row.lat !== undefined ? row.lat : row.latitude
    if (lng === undefined || lng === null || lng === '' || lat === undefined || lat === null || lat === '') return null
    return { lng: Number(lng), lat: Number(lat) }
}

export function busVehiclePoints() {
    return (topicState.bus.vehicles || []).map((row, index) => {
        const position = coordinate(row)
        if (!position || Number.isNaN(position.lng) || Number.isNaN(position.lat)) return null
        const name = row.plateNo || row.vehicleNo || row.name || `公交车${index + 1}`
        return {
            ...row,
            id: row.id || row.vehicleId || row.code || `bus-vehicle-${index}`,
            code: `bus-vehicle-${row.id || row.vehicleId || index}`,
            name,
            lng: position.lng,
            lat: position.lat,
            group: 'bus-vehicle',
            tooltip: `<b>${name}</b><br/>${row.routeName || row.lineName || ''}`
        }
    }).filter(Boolean)
}

export function busStationPoints() {
    return (topicState.bus.stations || []).map((row, index) => {
        const position = coordinate(row)
        if (!position || Number.isNaN(position.lng) || Number.isNaN(position.lat)) return null
        const name = row.name || row.stationName || `公交站点${index + 1}`
        return {
            ...row,
            id: row.id || row.stationId || row.code || `bus-station-${index}`,
            code: `bus-station-${row.id || row.stationId || index}`,
            name,
            lng: position.lng,
            lat: position.lat,
            group: 'bus-station',
            tooltip: `<b>${name}</b>`
        }
    }).filter(Boolean)
}

const COACH_DIMENSION_TYPE = {
    staff: 'practitioner',
    practitioner: 'practitioner',
    vehicle: 'vehicle',
    vehicles: 'vehicle',
    company: 'enterprise',
    enterprise: 'enterprise',
    line: 'route',
    route: 'route'
}

function coachModeOf(row) {
    const value = String(row.lineType || row.serviceType || row.businessType || row.vehicleType || row.mode || row.type || '').toLowerCase()
    if (['charter', 'lkp', '包车', '包车客运', '旅游包车'].indexOf(value) >= 0) return 'charter'
    if (['scheduled', 'lkb', 'bus', '班车', '班车客运', '班线客运'].indexOf(value) >= 0) return 'scheduled'
    return 'all'
}

export function coachSubjectRows(dimension, mode = 'all') {
    const type = COACH_DIMENSION_TYPE[dimension] || dimension
    const source = type === 'route' ? (topicState.coach.lines || []) : (topicState.coach.subjects || [])
    return source.filter(row => {
        const rowType = String(row.subjectType || row.type || '').toLowerCase()
        const matchesType = type === 'route' || rowType === type ||
            (type === 'practitioner' && ['staff', 'practitioner'].indexOf(rowType) >= 0)
        const matchesMode = !mode || mode === 'all' || coachModeOf(row) === mode
        return matchesType && matchesMode
    }).map((row, index) => ({
        ...row,
        index: index + 1,
        id: row.id || row.subjectId || row.lineId || row.vehicleId || row.code,
        name: row.name || row.enterpriseName || row.driverName || row.plateNo || row.lineName || row.routeName || '-',
        licenseNo: row.licenseNo || row.certificateNo || row.plateNo || row.signNo || '-',
        scope: row.businessScope || row.scope || row.lineTypeLabel || row.lineType || '-',
        district: row.districtName || row.regionName || row.district || row.regionCode || '-',
        validUntil: row.validUntil || row.licenseValidUntil || row.expireDate || '-',
        status: row.status || row.operatingStatus || '-',
        safetyCode: row.safetyCode || row.safetyCodeLabel || '-',
        mode: coachModeOf(row)
    }))
}

// 两客车辆点位只取接口返回的真实数据，无数据时保持空数组。
export function coachVehiclePoints(vehicleType) {
    const mapped = (topicState.coach.vehicles || [])
        .filter(row => !vehicleType || (row.vehicleType || row.lineType) === vehicleType)
        .map((row, index) => {
            const lng = row.lng !== undefined ? row.lng : row.longitude
            const lat = row.lat !== undefined ? row.lat : row.latitude
            if (lng === undefined || lng === null || lng === '' || lat === undefined || lat === null || lat === '') return null
            const name = row.plateNo || row.vehicleNo || row.name || `两客车${index + 1}`
            return {
                ...row,
                code: `coach-${row.id || row.vehicleId || index}`,
                name,
                lng: Number(lng),
                lat: Number(lat),
                status: row.status || row.operatingStatus || '在线'
            }
        })
        .filter(row => row && !Number.isNaN(row.lng) && !Number.isNaN(row.lat))
    return mapped
}

export function isCoachRunning(row) {
    const status = String((row && (row.status || row.operatingStatus)) || '').toLowerCase()
    return !['停运', '离线', '注销', 'offline', 'stopped', 'disabled'].some(word => status.indexOf(word) >= 0)
}

export function coachVehiclesInBounds(bounds) {
    if (!bounds) return []
    const { minLng, maxLng, minLat, maxLat } = bounds
    return coachVehiclePoints().filter(row =>
        isCoachRunning(row) &&
        row.lng >= minLng && row.lng <= maxLng &&
        row.lat >= minLat && row.lat <= maxLat
    )
}
