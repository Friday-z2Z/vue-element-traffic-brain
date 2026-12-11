import request from '@/utils/request'

// ============================================================
// 物畅其流·涉港集卡专题接口封装，接口文档：02_物畅其流货运车船在线专题接口文档(1).md 第 25-36 节
// 通用参数说明：
// - dataVersion 所选总览返回的 meta.dataVersion，连续下钻时原样回传，可选
// - section     弹窗分区标识（main/s1/s2/s3/s4），默认 main，仅 detail 接口使用
// - 通用响应约定：缺失值或 null 不等于数值 0；百分比无需再乘以 100
// ============================================================

// ============ 涉港企业 ============

// 涉港企业总览查询：3 统计卡（集卡/货代/船代企业数）+ 区县企业分布柱图（seriesFilter 企业类型切换）
export function getContainerEnterpriseOverview(params) {
    return request({
        url: '/v1/freight/topics/container/cards/enterprises/overview',
        method: 'get',
        params
    })
}

// 涉港企业详情查询 section: main（涉港企业分析）/ s1（企业分析）/ s2（配套设施分析）/ s3（停车场）/ s4（堆场）
export function getContainerEnterpriseDetail(params) {
    return request({
        url: '/v1/freight/topics/container/cards/enterprises/detail',
        method: 'get',
        params
    })
}

// ============ 集卡车辆 ============

// 集卡车辆总览查询：3 统计卡（涉港集卡/油车/新能源数）+ 区县集卡分布柱图
export function getContainerVehicleOverview(params) {
    return request({
        url: '/v1/freight/topics/container/cards/vehicles/overview',
        method: 'get',
        params
    })
}

// 集卡车辆详情查询 section: main（涉港集卡车辆分析）：车龄分布柱图 + 注册地分布饼图 + 车辆明细表定义
export function getContainerVehicleDetail(params) {
    return request({
        url: '/v1/freight/topics/container/cards/vehicles/detail',
        method: 'get',
        params
    })
}

// ============ 从业人员 ============

// 从业人员总览查询：3 统计卡（从业人员数/集卡驾驶员/堆场作业人员）+ 从业人员构成饼图
export function getContainerPractitionerOverview(params) {
    return request({
        url: '/v1/freight/topics/container/cards/practitioners/overview',
        method: 'get',
        params
    })
}

// 从业人员详情查询 section: main（涉港集卡从业人员分析）：年龄结构饼图 + 人员明细表定义
export function getContainerPractitionerDetail(params) {
    return request({
        url: '/v1/freight/topics/container/cards/practitioners/detail',
        method: 'get',
        params
    })
}

// ============ 集卡供需运行 ============

// 集卡供需运行总览查询：3 统计卡（运价指数/堆场空箱率/进出港趟次）+ 近12个月运价指数折线
export function getContainerSupplyOverview(params) {
    return request({
        url: '/v1/freight/topics/container/cards/supply-demand/overview',
        method: 'get',
        params
    })
}

// 集卡供需运行详情查询 section: main（集卡供需运行分析）：运价指数折线 + 分口岸/堆场空箱率横条 + 明细表定义
export function getContainerSupplyDetail(params) {
    return request({
        url: '/v1/freight/topics/container/cards/supply-demand/detail',
        method: 'get',
        params
    })
}

// ============ 提箱效率 ============

// 提箱效率总览查询：2 统计卡（今日提箱单量/平均提箱时长）+ 提箱时长分布柱图
export function getContainerPickupOverview(params) {
    return request({
        url: '/v1/freight/topics/container/cards/pickup-efficiency/overview',
        method: 'get',
        params
    })
}

// 提箱效率详情查询 section: main（提箱效率分析）：时长分布柱图 + 平均提箱时长折线 + 超时明细表定义
export function getContainerPickupDetail(params) {
    return request({
        url: '/v1/freight/topics/container/cards/pickup-efficiency/detail',
        method: 'get',
        params
    })
}

// ============ 安全预警监测 ============

// 安全预警监测总览查询：2 统计卡（经营资质/违规营运行为预警）+ 违规构成横条图
export function getContainerSafetyOverview(params) {
    return request({
        url: '/v1/freight/topics/container/cards/safety-warnings/overview',
        method: 'get',
        params
    })
}

// 安全预警监测详情查询 section: main（安全预警监测分析）：资质/违规横条图 + 处置状态饼图 + 预警明细表定义
export function getContainerSafetyDetail(params) {
    return request({
        url: '/v1/freight/topics/container/cards/safety-warnings/detail',
        method: 'get',
        params
    })
}

// ============ 通用明细表格 / 单条档案接口（2026-12-11 接口清单新增） ============
// card 取值：enterprises/vehicles/practitioners/supply-demand/pickup-efficiency/safety-warnings
// table 为下钻分区响应 tables[].table 返回的表名（t1…）；child 为档案 detail.tables[].table（a1…）

// 卡片明细表分页查询：params 可选 keyword / filters（表定义 filters[].id 的 JSON 字符串）/ page / pageSize（1-100，默认 20）/ dataVersion
export function getContainerCardRows(card, table, params) {
    return request({
        url: `/v1/freight/topics/container/cards/${card}/tables/${table}/rows`,
        method: 'get',
        params
    })
}

// 卡片明细表单条档案查询：id 为 rows 接口返回的行标识；detail 字段可选（无档案时不返回）
export function getContainerCardRowArchive(card, table, id, params) {
    return request({
        url: `/v1/freight/topics/container/cards/${card}/tables/${table}/rows/${id}`,
        method: 'get',
        params
    })
}

// 档案子表分页查询：分页结构同 rows 接口，child 为档案 detail.tables[].table 返回的子表名
export function getContainerCardRowChildRows(card, table, id, child, params) {
    return request({
        url: `/v1/freight/topics/container/cards/${card}/tables/${table}/rows/${id}/tables/${child}/rows`,
        method: 'get',
        params
    })
}

// 卡片明细表定义查询（5.1）：返回 {columns: 列名数组（顺序即 cells 列序）, filters: [{id, label, col, type, options}]}，
// 表头/下拉筛选/filters 参数均以本接口为准，不再硬编码列序
export function getContainerTableDefinition(card, table, params) {
    return request({
        url: `/v1/freight/topics/container/cards/${card}/tables/${table}/definition`,
        method: 'get',
        params
    })
}

// 档案子表定义查询（5.4）：返回 {columns: 列名数组}，子表一般无 filters；id 为档案行标识
export function getContainerChildTableDefinition(card, table, id, child, params) {
    return request({
        url: `/v1/freight/topics/container/cards/${card}/tables/${table}/rows/${id}/tables/${child}/definition`,
        method: 'get',
        params
    })
}
