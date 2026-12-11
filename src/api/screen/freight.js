import request from '@/utils/request'

// ============================================================
// 物畅其流（page-two）接口封装，接口文档：trans-brain (4).md（字典仍以 trans-brain (3).md 为准）
// 通用参数说明：
// - year    业务年度（int32），可选
// - month   月份（MM 或 YYYY-MM），可选
// - regionCode 地区编码，可选；当前预留为空（全域），待接字典后统一注入
// - 分页参数 page 从 1 开始，pageSize 按需设置（map/features 上限 100）
// - 通用响应约定：缺失值或 null 不等于数值 0；百分比无需再乘以 100
// ============================================================

// ============ 物畅其流接口 / 甬港畅通 ============

// 易港通平台用户的日、月快照；仅返回正式批次数据。
export function getPortPlatformUsers(params) {
    return request({ url: '/v1/freight/port/platform-users/insights', method: 'get', params })
}

// 停车场使用情况总览查询
export function getParkingOverview(params) {
    return request({
        url: '/v1/freight/parking/overview',
        method: 'get',
        params
    })
}

// 堆场运行总览查询
export function getYardsOverview(params) {
    return request({
        url: '/v1/freight/yards/overview',
        method: 'get',
        params
    })
}

// 读取同一发布版本的全部设施快照，避免总览接口仅返回前十条。
export async function getFacilitySnapshots(type, filters) {
    const url = type === 'parking' ? '/v1/freight/parking/records' : '/v1/freight/yards/records'
    const records = []
    let page = 1
    let total = 0
    let dataVersion = filters.dataVersion || null
    do {
        const params = { ...filters, page, pageSize: 100 }
        if (dataVersion) params.dataVersion = dataVersion
        const response = await request({ url, method: 'get', params })
        if (!response || !response.data || (response.meta && response.meta.dataState === 'NO_DATA')) return []
        const actualVersion = response.meta && response.meta.dataVersion
        if (dataVersion && actualVersion !== dataVersion) throw new Error('设施记录发布版本发生变化')
        dataVersion = actualVersion
        const batch = response.data.list || []
        records.push(...batch.map(row => ({ ...row, dataVersion: response.meta && response.meta.dataVersion, asOfDate: response.meta && response.meta.asOfDate })))
        total = response.data.total || 0
        if (!batch.length && records.length < total) throw new Error('设施记录分页不完整')
        if (!dataVersion && records.length < total) throw new Error('设施记录缺少发布版本')
        page++
    } while (records.length < total)
    return records
}

export async function getReservationRecords(filters) {
    const records = []
    let page = 1
    let total = 0
    let version = filters.dataVersion || null
    do {
        const params = { ...filters, page, pageSize: 100 }
        if (version) params.dataVersion = version
        const response = await request({ url: '/v1/freight/reservations/records', method: 'get', params })
        if (!response || !response.data || (response.meta && response.meta.dataState === 'NO_DATA')) return []
        const actualVersion = response.meta && response.meta.dataVersion
        if (version && actualVersion !== version) throw new Error('预约记录发布版本发生变化')
        version = actualVersion
        const batch = response.data.list || []
        records.push(...batch)
        total = response.data.total || 0
        if (!batch.length && records.length < total) throw new Error('预约记录分页不完整')
        if (!version && records.length < total) throw new Error('预约记录缺少发布版本')
        page++
    } while (records.length < total)
    return records
}

export async function getPortRecords(url, filters) {
    const records = []
    let page = 1
    let total = 0
    let version = filters.dataVersion || null
    let meta = null
    do {
        const params = { ...filters, page, pageSize: 100 }
        if (version) params.dataVersion = version
        const response = await request({ url, method: 'get', params })
        if (!response || !response.data || (response.meta && response.meta.dataState === 'NO_DATA')) return { records: [], meta: response && response.meta }
        meta = response.meta
        const actual = meta && meta.dataVersion
        if (version && actual !== version) throw new Error('港口记录发布版本发生变化')
        version = actual
        const batch = response.data.list || []
        records.push(...batch)
        total = response.data.total || 0
        if (!batch.length && records.length < total) throw new Error('港口记录分页不完整')
        if (!version && records.length < total) throw new Error('港口记录缺少发布版本')
        page++
    } while (records.length < total)
    return { records, meta }
}

// 停车场、堆场预约统计查询
export function getReservationsOverview(params) {
    return request({
        url: '/v1/freight/reservations/overview',
        method: 'get',
        params
    })
}

// 货运企业经营状态统计（甬港畅通）
export function getPortCapacity(params) {
    return request({
        url: '/v1/freight/port/capacity',
        method: 'get',
        params
    })
}

// 港口流量流向查询
export function getPortFlows(params) {
    return request({
        url: '/v1/freight/port/flows',
        method: 'get',
        params
    })
}

// 提箱单总览查询
export function getBillsOverview(params) {
    return request({
        url: '/v1/freight/port/bills/overview',
        method: 'get',
        params
    })
}

// 集卡聚集预警清单
export function getGatheringAlerts(params) {
    return request({ url: '/v1/freight/port/gathering-alerts', method: 'get', params })
}

// 设施主档用于将预约统计中的设施编号转换为名称
export function getSharedFacilities(params) {
    return request({ url: '/v1/shared/facilities', method: 'get', params })
}

// ============ 物畅其流接口 / 货运车船在线 ============

// 运力规模总览查询 subjectType: enterprise / vehicle / ship / practitioner
export function getCapacityOverview(params) {
    return request({
        url: '/v1/freight/capacity/overview',
        method: 'get',
        params
    })
}

// 货运业态分析查询 subjectType: enterprise / vehicle / ship / practitioner
export function getCapacityIndustries(params) {
    return request({
        url: '/v1/freight/capacity/industries',
        method: 'get',
        params
    })
}

// 货运区县分布查询 subjectType: enterprise / vehicle / ship / practitioner
export function getCapacityDistricts(params) {
    return request({
        url: '/v1/freight/capacity/districts',
        method: 'get',
        params
    })
}

// 企业信用与事故查询
export function getEnterpriseRankings(params) {
    return request({
        url: '/v1/freight/enterprise-rankings',
        method: 'get',
        params
    })
}

// 供需运行查询
export function getSupplyDemand(params) {
    return request({
        url: '/v1/freight/supply-demand',
        method: 'get',
        params
    })
}

// 货运安全预警总览查询 period: 7d / 30d / year
export function getWarningsOverview(params) {
    return request({
        url: '/v1/freight/warnings/overview',
        method: 'get',
        params
    })
}

// 车辆历史轨迹与最新定位 plateNo 必填；view: history / realtime
export function getVehicleTracks(params) {
    return request({
        url: '/v1/freight/vehicle-tracks',
        method: 'get',
        params
    })
}

// ============ 物畅其流接口 / 物流图谱 ============

// 货运场地总览查询
export function getFacilitiesOverview(params) {
    return request({
        url: '/v1/freight/facilities/overview',
        method: 'get',
        params
    })
}

// 区县场地占比查询 type: road / water / rail / air / postal
export function getFacilitiesDistricts(params) {
    return request({
        url: '/v1/freight/facilities/districts',
        method: 'get',
        params
    })
}

// 货运场地查看更多查询 type 必填: road / water / rail / air / postal
export function getFacilities(params) {
    return request({
        url: '/v1/freight/facilities',
        method: 'get',
        params
    })
}

// 货运量分析查询
export function getFreightVolumes(params) {
    return request({
        url: '/v1/freight/volumes',
        method: 'get',
        params
    })
}

// 周转量分析查询
export function getFreightTurnovers(params) {
    return request({
        url: '/v1/freight/turnovers',
        method: 'get',
        params
    })
}

// 对外货运流向分析查询
export function getCargoFlowsOverview(params) {
    return request({
        url: '/v1/freight/cargo-flows/overview',
        method: 'get',
        params
    })
}

// 危险货物道路运输分析查询（货运量分析下钻 tab）
export function getDangerAnalysis(params) {
    return request({
        url: '/v1/freight/danger-analysis',
        method: 'get',
        params
    })
}

// 货源/流向排名查询（货运分析下钻·集卡流向）cargoType: container/bulk/dangerous/cold；direction: inbound/outbound
export function getCargoFlowSources(params) {
    return request({
        url: '/v1/freight/cargo-flows/sources',
        method: 'get',
        params
    })
}

// 邮政快递月度趋势查询（业务总量/快递业务量/邮政业务量）
export function getPostalTrend(params) {
    return request({
        url: '/v1/freight/postal/trend',
        method: 'get',
        params
    })
}

// 分货种货运量及发送量查询（公路/水路/铁路，货运场站下钻图表）
export function getCargoTypeVolumes(params) {
    return request({
        url: '/v1/freight/cargo-types',
        method: 'get',
        params
    })
}

// 机场货邮月度吞吐查询（月度趋势 + 货类占比）
export function getAirportMail(params) {
    return request({
        url: '/v1/freight/airport-mail',
        method: 'get',
        params
    })
}

// 宁波舟山港年度吞吐量查询（总量与分货类，近五年）
export function getPortThroughput(params) {
    return request({
        url: '/v1/freight/atlas/throughput',
        method: 'get',
        params
    })
}

// 多式联运总览查询（海铁/海河联运年度与月度运量）
export function getMultimodalOverview(params) {
    return request({
        url: '/v1/freight/multimodal/overview',
        method: 'get',
        params
    })
}

// 客货邮站点年月运输量统计查询（货运分析下钻明细表）
export function getPostStations(params) {
    return request({
        url: '/v1/freight/post/stations',
        method: 'get',
        params
    })
}

// 客货邮物流线路分页查询（货运分析下钻明细表）
export function getPostRoutes(params) {
    return request({
        url: '/v1/freight/post/routes',
        method: 'get',
        params
    })
}

// 客货邮运输货物类型排行查询（货运分析下钻图表）
export function getPostCargoTypes(params) {
    return request({
        url: '/v1/freight/post/cargo-types',
        method: 'get',
        params
    })
}

// ============ 物畅其流接口 / 模块总览与共用地图 ============

// 物畅其流总览查询（port / capacity / volumes / parking 四块汇总）
export function getFreightOverview(params) {
    return request({
        url: '/v1/freight/overview',
        method: 'get',
        params
    })
}

// 货运地图要素 mapView: port / vehicles / logistics
export function getMapFeatures(params) {
    return request({
        url: '/v1/freight/map/features',
        method: 'get',
        params
    })
}

// ============ 重载普货专题（heavy） ============

const getHeavy = (url, params) => request({ url, method: 'get', params, silent: true })

// 专题总览
export function getHeavyOverview(params) {
    return getHeavy('/v1/freight/topics/heavy/overview', params)
}

// 卡片总览/下钻，card 见接口清单（enterprises/vehicles/practitioners/...）
export function getHeavyCardOverview(card, params) {
    return getHeavy(`/v1/freight/topics/heavy/cards/${card}/overview`, params)
}

export function getHeavyCardDetail(card, params) {
    return getHeavy(`/v1/freight/topics/heavy/cards/${card}/detail`, params)
}

// 通用明细表/档案/档案子表
export function getHeavyTableRows(card, table, params) {
    return getHeavy(`/v1/freight/topics/heavy/cards/${card}/tables/${table}/rows`, params)
}

export function getHeavyTableRow(card, table, id, params) {
    return getHeavy(`/v1/freight/topics/heavy/cards/${card}/tables/${table}/rows/${id}`, params)
}

export function getHeavyChildRows(card, table, id, child, params) {
    return getHeavy(`/v1/freight/topics/heavy/cards/${card}/tables/${table}/rows/${id}/tables/${child}/rows`, params)
}
