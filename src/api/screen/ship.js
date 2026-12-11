import request from '@/utils/request'

const get = (url, params) => request({
    url,
    method: 'get',
    params,
    silent: true
})

// 货运船舶专题卡片接口（OpenAPI 默认模块）：overview 为面板总览，detail 为下探明细。
// 六个模块：enterprises 船运企业 / vessels 船舶结构 / practitioners 从业人员 /
// terminals 码头与船籍 / capacity 运力趋势 / warnings 监测预警
// 公共可选参数 dataVersion：沿用总览返回的 meta.dataVersion 保证同屏同批次；
// detail 额外支持 section：为空返回页签结构，传页签 section（s1/s2/s3）返回该页签明细
const card = (module, type) => `/v1/freight/topics/ship/cards/${module}/${type}`

// ── 货运船舶 · 船运企业 ──────────────────────────────────
export function getShipEnterprises(params) {
    return get(card('enterprises', 'overview'), params)
}

export function getShipEnterprisesDetail(params) {
    return get(card('enterprises', 'detail'), params)
}

// ── 货运船舶 · 船舶结构 ──────────────────────────────────
export function getShipVessels(params) {
    return get(card('vessels', 'overview'), params)
}

export function getShipVesselsDetail(params) {
    return get(card('vessels', 'detail'), params)
}

// ── 货运船舶 · 从业人员 ──────────────────────────────────
export function getShipPractitioners(params) {
    return get(card('practitioners', 'overview'), params)
}

export function getShipPractitionersDetail(params) {
    return get(card('practitioners', 'detail'), params)
}

// ── 货运船舶 · 码头与船籍 ────────────────────────────────
export function getShipTerminals(params) {
    return get(card('terminals', 'overview'), params)
}

export function getShipTerminalsDetail(params) {
    return get(card('terminals', 'detail'), params)
}

// ── 货运船舶 · 运力趋势 ──────────────────────────────────
export function getShipCapacity(params) {
    return get(card('capacity', 'overview'), params)
}

export function getShipCapacityDetail(params) {
    return get(card('capacity', 'detail'), params)
}

// ── 货运船舶 · 监测预警 ──────────────────────────────────
export function getShipWarnings(params) {
    return get(card('warnings', 'overview'), params)
}

export function getShipWarningsDetail(params) {
    return get(card('warnings', 'detail'), params)
}
