import request from '@/utils/request'

// 地区查询
export function getSharedRegions(params) {
    return request({
        url: '/v1/shared/regions/tree',
        method: 'get',
        params
    })
}

// 公路、航道里程总览查询（domain: road 公路 / port 港航，不传默认 road）
export function getMileageOverview(params) {
    return request({
        url: '/v1/link/facilities/mileage',
        method: 'get',
        params
    })
}

// 公路、港航设备总览查询
export function getDevicesOverview(params) {
    return request({
        url: '/v1/link/devices/overview',
        method: 'get',
        params
    })
}

// 公路、港航设备列表查询（分页，pageSize 最大 100）
export function getDevicesList(params) {
    return request({
        url: '/v1/link/devices',
        method: 'get',
        params
    })
}

// 设备详情查询
export function getDeviceDetail(id, params) {
    return request({
        url: `/v1/link/devices/${id}`,
        method: 'get',
        params
    })
}

// 桥梁、隧道、边坡总览查询（公路领域传 domain=road）
export function getStructuresOverview(params) {
    return request({
        url: '/v1/link/structures/overview',
        method: 'get',
        params
    })
}

// 桥梁、隧道、边坡列表查询（facilityType: bridge / tunnel / slope，分页）
export function getStructuresList(params) {
    return request({
        url: '/v1/link/structures',
        method: 'get',
        params
    })
}

// 桥梁、隧道、边坡详情查询
export function getStructureDetail(id, params) {
    return request({
        url: `/v1/link/structures/${id}`,
        method: 'get',
        params
    })
}

// 船闸、待泊区总览查询（港航重点结构物）
export function getPortStructuresOverview(params) {
    return request({
        url: '/v1/link/port-structures/overview',
        method: 'get',
        params
    })
}

// 船闸列表查询（分页）
export function getShipLocksList(params) {
    return request({
        url: '/v1/link/ship-locks',
        method: 'get',
        params
    })
}

// 船闸详情查询
export function getShipLockDetail(id, params) {
    return request({
        url: `/v1/link/ship-locks/${id}`,
        method: 'get',
        params
    })
}

// 待泊区列表查询（分页）
export function getWaitingAreasList(params) {
    return request({
        url: '/v1/link/waiting-areas',
        method: 'get',
        params
    })
}

// 待泊区详情查询
export function getWaitingAreaDetail(id, params) {
    return request({
        url: `/v1/link/waiting-areas/${id}`,
        method: 'get',
        params
    })
}

// 设备在线状态时序清单（24 小时状态传 timeGrain=hour，近 7 天在线率传 timeGrain=day；
// 需同时传 deviceId、dateFrom、dateTo 和 sortBy=observedAt）
export function getDeviceObservations(params) {
    return request({
        url: '/v1/link/device-observations',
        method: 'get',
        params
    })
}

// 设备在线状态时序详情
export function getDeviceObservationDetail(id, params) {
    return request({
        url: `/v1/link/device-observations/${id}`,
        method: 'get',
        params
    })
}

// 桥区水域分布统计
export function getBridgeZonesOverview(params) {
    return request({
        url: '/v1/link/bridge-zones/overview',
        method: 'get',
        params
    })
}

// 桥区水域清单（分页）
export function getBridgeZonesList(params) {
    return request({
        url: '/v1/link/bridge-zones',
        method: 'get',
        params
    })
}

// 桥区水域详情
export function getBridgeZoneDetail(id, params) {
    return request({
        url: `/v1/link/bridge-zones/${id}`,
        method: 'get',
        params
    })
}

// 跨航桥梁清单（分页）
export function getCrossingBridgesList(params) {
    return request({
        url: '/v1/link/crossing-bridges',
        method: 'get',
        params
    })
}

// 跨航桥梁详情
export function getCrossingBridgeDetail(id, params) {
    return request({
        url: `/v1/link/crossing-bridges/${id}`,
        method: 'get',
        params
    })
}

