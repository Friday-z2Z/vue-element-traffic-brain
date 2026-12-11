import request from '@/utils/request'

const get = (url, params) => request({
    url,
    method: 'get',
    params,
    silent: true
})

// 网络货运专题卡片接口（OpenAPI 默认模块）：overview 为面板总览，detail 为下探明细。
// 六个模块：enterprises 企业 / vehicles 车辆 / drivers 驾驶员 / waybills 运单 / capacity 运力 / warnings 监测预警
// 公共可选参数 dataVersion：沿用总览返回的 meta.dataVersion 保证同屏同批次；
// detail 额外支持 section：为空返回页签结构，传页签 section（s1/s2）返回该页签明细
const card = (module, type) => `/v1/freight/topics/network/cards/${module}/${type}`

// ── 网络货运 · 企业数据分析 ──────────────────────────────
export function getNetworkEnterprises(params) {
    return get(card('enterprises', 'overview'), params)
}

export function getNetworkEnterprisesDetail(params) {
    return get(card('enterprises', 'detail'), params)
}

// ── 网络货运 · 车辆数据分析 ──────────────────────────────
export function getNetworkVehicles(params) {
    return get(card('vehicles', 'overview'), params)
}

export function getNetworkVehiclesDetail(params) {
    return get(card('vehicles', 'detail'), params)
}

// ── 网络货运 · 驾驶员数据分析 ────────────────────────────
export function getNetworkDrivers(params) {
    return get(card('drivers', 'overview'), params)
}

export function getNetworkDriversDetail(params) {
    return get(card('drivers', 'detail'), params)
}

// ── 网络货运 · 运单数据分析 ──────────────────────────────
export function getNetworkWaybills(params) {
    return get(card('waybills', 'overview'), params)
}

export function getNetworkWaybillsDetail(params) {
    return get(card('waybills', 'detail'), params)
}

// ── 网络货运 · 运力分析 ──────────────────────────────────
export function getNetworkCapacity(params) {
    return get(card('capacity', 'overview'), params)
}

export function getNetworkCapacityDetail(params) {
    return get(card('capacity', 'detail'), params)
}

// ── 网络货运 · 监测预警 ──────────────────────────────────
export function getNetworkWarnings(params) {
    return get(card('warnings', 'overview'), params)
}

export function getNetworkWarningsDetail(params) {
    return get(card('warnings', 'detail'), params)
}
