/**
 * 企业智服 · 页面数据装载
 *
 * 一次装载出「企业风险预警 / 靶向处置 / 统计分析」三个模块要用的数据，
 * 全部失败（没有后端）时返回 null，页面自动退回演示数据。
 *
 * 多请求联动：文档提供 meta.dataVersion + 请求参数 dataVersion，
 * 这里用统计接口的版本号约束后续列表请求，保证同屏数据同一批次。
 */

import {
    getEnterpriseCodes,
    getEnterpriseDisposals,
    getEnterpriseDisposalsOverview,
    getEnterpriseProfile,
    getEnterpriseProfiles,
    getEnterpriseWarning,
    getEnterpriseWarnings,
    getEnterpriseWarningsOverview
} from '@/api/enterprise'
import {
    toBizTypeRows,
    toDisposalRow,
    toDisposalStats,
    toDistrictRankRows,
    toDistrictRows,
    toEnterpriseRankRows,
    toFeedbackModel,
    toProfileDetail,
    toRiskProfile,
    toRiskRows,
    toTypeShares
} from './adapter'

const PAGE_SIZE = 100
const MAX_PAGES = 5

const unwrap = res => (res && res.data ? res.data : null)

/** 拉全量预警清单（超过 100 条自动翻页，最多 5 页） */
async function fetchWarningList(params) {
    const first = await getEnterpriseWarnings({ page: 1, pageSize: PAGE_SIZE, ...params })
    const data = unwrap(first)
    if (!data) return { list: [], meta: (first && first.meta) || null }

    const dataVersion = (first.meta && first.meta.dataVersion) || undefined
    let list = data.list || []
    const total = Number(data.total) || list.length
    let page = 1

    while (list.length < total && page < MAX_PAGES) {
        page += 1
        // eslint-disable-next-line no-await-in-loop
        const next = await getEnterpriseWarnings({
            page,
            pageSize: PAGE_SIZE,
            dataVersion,
            ...params
        })
        const nextList = (unwrap(next) || {}).list || []
        if (!nextList.length) break
        list = list.concat(nextList)
    }

    return { list, meta: (first && first.meta) || null }
}

/** 拉全量处置记录（超过 100 条自动翻页，最多 5 页） */
async function fetchDisposalList(params) {
    const first = await getEnterpriseDisposals({ page: 1, pageSize: PAGE_SIZE, ...params })
    const data = unwrap(first)
    if (!data) return []

    const dataVersion = (first.meta && first.meta.dataVersion) || undefined
    let list = data.list || []
    const total = Number(data.total) || list.length
    let page = 1

    while (list.length < total && page < MAX_PAGES) {
        page += 1
        // eslint-disable-next-line no-await-in-loop
        const next = await getEnterpriseDisposals({ page, pageSize: PAGE_SIZE, dataVersion, ...params })
        const nextList = (unwrap(next) || {}).list || []
        if (!nextList.length) break
        list = list.concat(nextList)
    }

    return list
}

/**
 * 装载整页数据
 * @param {Object} params 通用筛选（year/month/asOfDate/regionCode…）
 * @returns {Promise<Object|null>} null 表示接口不可用
 */
export async function loadPageFourData(params = {}) {
    const [overviewRes, disposalRes, listRes, disposalList] = await Promise.all([
        getEnterpriseWarningsOverview({ ...params }).catch(() => null),
        getEnterpriseDisposalsOverview({ ...params }).catch(() => null),
        fetchWarningList({ ...params }).catch(() => null),
        fetchDisposalList({ ...params }).catch(() => [])
    ])

    const overviewData = unwrap(overviewRes)
    const disposalData = unwrap(disposalRes)
    const listData = listRes || { list: [] }

    // 三个接口都拿不到，视为后端不可用
    if (!overviewData && !disposalData && !listData.list.length) return null

    const riskRows = toRiskRows(listData.list)
    const overview = (overviewData && overviewData.overview) || {}
    const distribution = (overviewData && overviewData.distribution) || {}

    // 清单按企业聚合：补企业排名里的名称/区县/分类条数，以及区县涉及企业数
    const enterpriseIndex = {}
    const districtEnterprises = {}
    riskRows.forEach(row => {
        const key = row.enterpriseId || row.name
        const item = enterpriseIndex[key] || {
            name: row.name,
            district: row.district,
            qual: 0,
            red: 0,
            punish: 0,
            count: 0
        }
        item[row.type] = (item[row.type] || 0) + 1
        item.count += 1
        enterpriseIndex[key] = item

        const districtKey = row.districtKey
        if (districtKey) {
            if (!districtEnterprises[districtKey]) districtEnterprises[districtKey] = new Set()
            districtEnterprises[districtKey].add(key)
        }
    })

    const districtRows = toDistrictRows(distribution, overview).map(item => ({
        ...item,
        enterprises: districtEnterprises[item.name]
            ? districtEnterprises[item.name].size
            : item.enterprises
    }))

    // 数据截止日：概览卡右上角的统计口径标签
    const asOfDate = (overviewRes && overviewRes.meta && overviewRes.meta.asOfDate) || ''

    const disposalStats = disposalData
        ? toDisposalStats(disposalData.overview, disposalData.distribution)
        : toDisposalStats(overview, distribution)
    // 「清单企业」按 distribution 企业维度分组条数取；接口未返回该维度时用清单去重兜底
    if (!disposalStats[0].value && riskRows.length) {
        disposalStats[0] = {
            ...disposalStats[0],
            value: new Set(riskRows.map(row => row.enterpriseId || row.name)).size
        }
    }

    return {
        dataVersion: (overviewRes && overviewRes.meta && overviewRes.meta.dataVersion) || '',
        dataState: (overviewRes && overviewRes.meta && overviewRes.meta.dataState) || 'NO_DATA',
        riskRows,
        disposalRows: riskRows.map(toDisposalRow),
        // 预警总览卡：待核查条数 / 本期总数 / 涉及企业 / 紧急条数
        riskOverview: {
            period: asOfDate ? `截至 ${asOfDate}` : '',
            total: Number(overview.total) || riskRows.length,
            pending: Number(overview.pendingCount) || 0,
            // 接口 overview 没有紧急条数字段，按清单 level=urgent 统计
            urgent: riskRows.filter(row => row.level === 'urgent').length,
            enterprises: riskRows.length
                ? new Set(riskRows.map(row => row.enterpriseId || row.name)).size
                : 0
        },
        disposalStats,
        districtRows,
        // 区县排名（监测预警分析）：预警数取接口口径，红码数/办结率用清单聚合
        districtRankRows: toDistrictRankRows(districtRows, riskRows),
        // 按企业类型预警分布
        bizTypeRows: toBizTypeRows(distribution, overview, riskRows),
        typeShares: toTypeShares(distribution, overview),
        enterpriseRankRows: toEnterpriseRankRows(
            (overviewData && overviewData.enterpriseRankings) || [],
            distribution,
            enterpriseIndex
        ),
        // 反馈情况分析：按承办单位聚合处置记录（无记录时为 null，组件退回演示数据）
        feedback: toFeedbackModel(disposalList, disposalData && disposalData.overview)
    }
}

/* ------------------------------------------------------------------ 企业画像 */

/**
 * 拉企业档案：先用 enterpriseId 直取详情，失败或字段不符时退回清单查询取第一条。
 * 文档里 profiles/{id} 的 path id 是「记录标识」，而预警只给 enterpriseId，
 * 盲接阶段两条路都试，联调时按后端实际行为收敛成一条。
 */
async function fetchProfile(enterpriseId) {
    const detail = unwrap(await getEnterpriseProfile(enterpriseId).catch(() => null))
    if (detail && (detail.unifiedCreditCode || detail.legalRepresentative || detail.enterpriseName)) {
        return detail
    }
    const listRes = unwrap(await getEnterpriseProfiles({ enterpriseId, pageSize: 1 }).catch(() => null))
    return ((listRes || {}).list || [])[0] || null
}

/**
 * 装载企业画像（抽屉打开时按需请求）
 * @param {Object} row 处置清单行
 * @returns {Promise<Object|null>} null 表示接口不可用，抽屉退回演示派生
 */
export async function loadEnterpriseProfile(row) {
    const enterpriseId = row && row.enterpriseId
    if (!enterpriseId) return null

    const [profile, codesRes, warningsRes, disposalsRes] = await Promise.all([
        fetchProfile(enterpriseId).catch(() => null),
        getEnterpriseCodes({ enterpriseId, pageSize: 100, sortBy: 'assignedAt', sortDirection: 'desc' })
            .catch(() => null),
        getEnterpriseWarnings({ enterpriseId, pageSize: 100 }).catch(() => null),
        getEnterpriseDisposals({ enterpriseId, pageSize: 100 }).catch(() => null)
    ])

    const codes = ((unwrap(codesRes) || {}).list) || []
    const warnings = ((unwrap(warningsRes) || {}).list) || []
    const disposals = ((unwrap(disposalsRes) || {}).list) || []

    // 四个接口全空视为不可用
    if (!profile && !codes.length && !warnings.length && !disposals.length) return null

    return toProfileDetail({ row, profile, codes, warnings, disposals })
}

/* ------------------------------------------------------------------ 预警详情补充 */

/**
 * 预警详情面板的档案与同企业预警记录（选中某条预警时按需请求）
 * 预警清单接口不返回嵌套档案，档案要单独查 profiles；同企业预警用 enterpriseId 查。
 * @returns {Promise<Object|null>} { profile, records }，null 表示接口不可用
 */
export async function loadRiskDetailExtra(row) {
    const enterpriseId = row && row.enterpriseId
    if (!enterpriseId) return null

    const [profile, warningsRes] = await Promise.all([
        fetchProfile(enterpriseId).catch(() => null),
        getEnterpriseWarnings({ enterpriseId, pageSize: 100 }).catch(() => null)
    ])
    const list = ((unwrap(warningsRes) || {}).list) || []
    if (!profile && !list.length) return null

    return {
        profile: toRiskProfile(profile),
        records: toRiskRows(list)
    }
}

/** 单条预警详情（清单里已有同构字段，仅在需要刷新单条时用） */
export async function loadWarningDetail(id, params = {}) {
    const res = await getEnterpriseWarning(id, params).catch(() => null)
    const data = unwrap(res)
    return data ? toRiskRows([data])[0] : null
}
