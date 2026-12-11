/**
 * 企业智服 · 页面数据装载
 *
 * 按视图分开装载，切到哪个 type 只请求该 type 自己的接口，便于定位问题：
 *   loadRiskView      企业风险预警 → warnings/overview + warnings 清单
 *   loadDisposalView  靶向处置     → disposals/overview + warnings 清单
 *   loadAnalysisView  统计分析     → warnings/overview（含三种类型筛选）+ disposals 总览与记录
 *
 * 全部失败（没有后端）时返回 null，页面显示空态。
 *
 * 多请求联动：文档提供 meta.dataVersion + 请求参数 dataVersion，
 * 这里用统计接口的版本号约束后续列表请求，保证同屏数据同一批次。
 */

import {
    getEnterpriseCodes,
    getEnterpriseDisposals,
    getEnterpriseDisposalsOverview,
    getEnterpriseFeedbackAnalysis,
    getEnterprisePenalties,
    getEnterpriseProfileDetail,
    getEnterpriseProfiles,
    getEnterpriseRelations,
    getEnterpriseWarning,
    getEnterpriseWarnings,
    getEnterpriseWarningsOverview
} from '@/api/enterprise'
import {
    countEnterpriseGroups,
    fetchRegionMap,
    itemValue,
    pickDimension,
    toBizTypeRows,
    toDisposalRow,
    toDisposalStats,
    toDistrictRankRows,
    toDistrictRows,
    toEnterpriseRankRows,
    toFeedbackAnalysisModel,
    toFeedbackModel,
    toPenaltyRecords,
    toProfileDetail,
    toRiskProfile,
    toRiskRows,
    toTypeShares
} from './adapter'

const PAGE_SIZE = 100

const unwrap = res => (res && res.data ? res.data : null)

/**
 * dataVersion 失效判断（后端契约 2026-12-09：显式版本不可用返回
 * HTTP 409 / DATA_VERSION_EXPIRED，应去掉版本号刷新整组数据，不能当普通空数据处理）
 */
function isVersionExpired(error) {
    if (!error) return false
    return error.status === 409 ||
        error.code === 'DATA_VERSION_EXPIRED' ||
        /DATA_VERSION_EXPIRED/i.test(String(error.message || ''))
}

/** 拉全量预警清单（后端无页数上限：翻页至 total 取完；翻页遇 409 去掉版本号重试） */
async function fetchWarningList(params) {
    const first = await getEnterpriseWarnings({ page: 1, pageSize: PAGE_SIZE, ...params })
    const data = unwrap(first)
    if (!data) return { list: [], meta: (first && first.meta) || null }

    let dataVersion = (first.meta && first.meta.dataVersion) || undefined
    let list = data.list || []
    const total = Number(data.total) || list.length
    let page = 1

    while (list.length < total) {
        page += 1
        // eslint-disable-next-line no-await-in-loop
        const next = await getEnterpriseWarnings({
            page,
            pageSize: PAGE_SIZE,
            dataVersion,
            ...params
        }).catch(async error => {
            if (!isVersionExpired(error) || !dataVersion) throw error
            dataVersion = undefined
            return getEnterpriseWarnings({ page, pageSize: PAGE_SIZE, ...params })
        })
        const nextList = (unwrap(next) || {}).list || []
        if (!nextList.length) break
        list = list.concat(nextList)
    }

    return { list, meta: (first && first.meta) || null }
}

/** 拉全量处置记录（后端无页数上限：翻页至 total 取完；翻页遇 409 去掉版本号重试） */
async function fetchDisposalList(params) {
    const first = await getEnterpriseDisposals({ page: 1, pageSize: PAGE_SIZE, ...params })
    const data = unwrap(first)
    if (!data) return []

    let dataVersion = (first.meta && first.meta.dataVersion) || undefined
    let list = data.list || []
    const total = Number(data.total) || list.length
    let page = 1

    while (list.length < total) {
        page += 1
        // eslint-disable-next-line no-await-in-loop
        const next = await getEnterpriseDisposals({ page, pageSize: PAGE_SIZE, dataVersion, ...params })
            .catch(async error => {
                if (!isVersionExpired(error) || !dataVersion) throw error
                dataVersion = undefined
                return getEnterpriseDisposals({ page, pageSize: PAGE_SIZE, ...params })
            })
        const nextList = (unwrap(next) || {}).list || []
        if (!nextList.length) break
        list = list.concat(nextList)
    }

    return list
}

/** distribution 某维度里 dimension=值 的分组项 total（数据库全量统计） */
function dimensionTotal(distribution, candidates, match) {
    const groups = pickDimension(distribution, candidates)
    const hit = groups.find(item => String(item.dimension || '') === match)
    return hit ? itemValue(hit) : 0
}

/** distribution 企业维度 → { 企业id: total } */
function dimensionTotals(distribution, candidates) {
    const groups = pickDimension(distribution, candidates)
    return groups.reduce((map, item) => {
        map[String(item.dimension || '')] = itemValue(item)
        return map
    }, {})
}

/**
 * 装载「企业风险预警」视图
 *
 * 只请求本视图要用的接口：
 *   /v1/enterprise/warnings/overview  预警总览（含 distribution 各维度）
 *   /v1/enterprise/warnings           预警清单（风险行）
 *   GET 地区树                        区县代码 → 中文名
 *
 * @param {Object} params 通用筛选（year/month/asOfDate/regionCode…）
 * @returns {Promise<Object|null>} null 表示接口不可用
 */
export async function loadRiskView(params = {}) {
    const [overviewRes, listRes, regionMap] = await Promise.all([
        getEnterpriseWarningsOverview({ ...params }).catch(() => null),
        fetchWarningList({ ...params }).catch(() => null),
        fetchRegionMap()
    ])

    const overviewData = unwrap(overviewRes)
    const listData = listRes || { list: [] }
    if (!overviewData && !listData.list.length) return null

    const riskRows = toRiskRows(listData.list)
    const overview = (overviewData && overviewData.overview) || {}
    const distribution = (overviewData && overviewData.distribution) || {}
    // 数据截止日：概览卡右上角的统计口径标签
    const asOfDate = (overviewRes && overviewRes.meta && overviewRes.meta.asOfDate) || ''

    return {
        view: 'risk',
        dataVersion: (overviewRes && overviewRes.meta && overviewRes.meta.dataVersion) || '',
        dataState: (overviewRes && overviewRes.meta && overviewRes.meta.dataState) || 'NO_DATA',
        riskRows,
        districtRows: toDistrictRows(distribution, overview, regionMap),
        // 预警总览卡：待核查条数 / 本期总数 / 涉及企业 / 紧急条数
        riskOverview: {
            period: asOfDate ? `截至 ${asOfDate}` : '',
            total: Number(overview.total) || riskRows.length,
            pending: Number(overview.pendingCount) || 0,
            // 紧急条数：distribution.level 维度 dimension=urgent 的 total（全量统计）
            urgent:
                dimensionTotal(distribution, ['level'], 'urgent') ||
                riskRows.filter(row => row.level === 'urgent').length,
            // 涉及企业数：distribution 企业维度分组条数（全量统计）
            enterprises:
                countEnterpriseGroups(distribution) ||
                (riskRows.length ? new Set(riskRows.map(row => row.enterpriseId || row.name)).size : 0)
        }
    }
}

/**
 * 装载「靶向处置」视图
 *
 * 只请求本视图要用的接口：
 *   /v1/enterprise/disposals/overview  处置统计卡
 *   /v1/enterprise/warnings            预警清单（处置行由预警行映射而来）
 *   /v1/enterprise/warnings/overview   处置统计卡兜底口径
 *
 * @param {Object} params 通用筛选（year/month/asOfDate/regionCode…）
 * @returns {Promise<Object|null>} null 表示接口不可用
 */
export async function loadDisposalView(params = {}) {
    const [disposalRes, overviewRes, listRes] = await Promise.all([
        getEnterpriseDisposalsOverview({ ...params }).catch(() => null),
        getEnterpriseWarningsOverview({ ...params }).catch(() => null),
        fetchWarningList({ ...params }).catch(() => null)
    ])

    const disposalData = unwrap(disposalRes)
    const overviewData = unwrap(overviewRes)
    const listData = listRes || { list: [] }
    if (!disposalData && !overviewData && !listData.list.length) return null

    const riskRows = toRiskRows(listData.list)
    const overview = (overviewData && overviewData.overview) || {}
    const distribution = (overviewData && overviewData.distribution) || {}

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
        view: 'disposal',
        dataVersion:
            (overviewRes && overviewRes.meta && overviewRes.meta.dataVersion) ||
            (disposalRes && disposalRes.meta && disposalRes.meta.dataVersion) ||
            '',
        dataState: (overviewRes && overviewRes.meta && overviewRes.meta.dataState) || 'NO_DATA',
        riskRows,
        disposalRows: riskRows.map(toDisposalRow),
        disposalStats
    }
}

/**
 * 装载「统计分析」视图
 *
 * 只请求本视图要用的接口：
 *   /v1/enterprise/warnings/overview   预警总览（另按三种预警类型各追加一次，用于企业排名分类条数）
 *   /v1/enterprise/disposals/overview  处置总览
 *   /v1/enterprise/disposals           处置记录（反馈时效聚合）
 *   /v1/enterprise/warnings            预警清单（企业排名名称/区县兜底）
 *   GET 地区树                         区县代码 → 中文名
 *
 * @param {Object} params 通用筛选（year/month/asOfDate/regionCode…）
 * @returns {Promise<Object|null>} null 表示接口不可用
 */
export async function loadAnalysisView(params = {}) {
    // 红码预警按区县 / 企业排名三类条数：按后端方案以 warningType 筛选总览追加请求
    // （一次总览的 distribution 同时含 regionCode / enterpriseId 等全部维度），
    // 统计在数据库全量执行，不依赖清单分页
    const [overviewRes, disposalRes, listRes, disposalList, regionMap, redOverviewRes, qualRes, punishRes, feedbackRes] =
        await Promise.all([
            getEnterpriseWarningsOverview({ ...params }).catch(() => null),
            getEnterpriseDisposalsOverview({ ...params }).catch(() => null),
            fetchWarningList({ ...params }).catch(() => null),
            fetchDisposalList({ ...params }).catch(() => []),
            fetchRegionMap(),
            getEnterpriseWarningsOverview({ ...params, warningType: 'redCode' }).catch(() => null),
            getEnterpriseWarningsOverview({ ...params, warningType: 'qualification' }).catch(() => null),
            getEnterpriseWarningsOverview({ ...params, warningType: 'penaltyFrequency' }).catch(() => null),
            // 反馈时效分析（2026-12-10 新接口：从最近一次派单到首次反馈，按预警去重）
            getEnterpriseFeedbackAnalysis({ ...params }).catch(() => null)
        ])

    const overviewData = unwrap(overviewRes)
    const disposalData = unwrap(disposalRes)
    const listData = listRes || { list: [] }
    if (!overviewData && !disposalData && !listData.list.length) return null

    const riskRows = toRiskRows(listData.list)
    const overview = (overviewData && overviewData.overview) || {}
    const distribution = (overviewData && overviewData.distribution) || {}

    // 统一版本号：追加的总览筛选请求带同一 dataVersion，保证同屏同批次
    const dataVersion = (overviewRes && overviewRes.meta && overviewRes.meta.dataVersion) || undefined

    // 清单按企业聚合：仅作企业排名名称/区县的兜底（接口数据优先）
    const enterpriseIndex = {}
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
    })

    // 企业排名三类条数：各筛选总览的企业维度 { 企业id: 条数 }
    const redDistribution = (unwrap(redOverviewRes) || {}).distribution || {}
    const typeCounts = {
        qual: dimensionTotals((unwrap(qualRes) || {}).distribution, ['enterpriseId']),
        red: dimensionTotals(redDistribution, ['enterpriseId']),
        punish: dimensionTotals((unwrap(punishRes) || {}).distribution, ['enterpriseId'])
    }

    // 红码预警数按区县代码合并（红码预警数 ≠ 当前红码企业数）
    const redByCode = dimensionTotals(redDistribution, ['regionCode'])
    const districtRows = toDistrictRows(distribution, overview, regionMap)

    return {
        view: 'analysis',
        dataVersion,
        dataState: (overviewRes && overviewRes.meta && overviewRes.meta.dataState) || 'NO_DATA',
        districtRows,
        // 区县排名（监测预警分析）：预警数/办结率取分组口径，红码数取筛选总览
        districtRankRows: toDistrictRankRows(districtRows, redByCode),
        // 按企业类型预警分布
        bizTypeRows: toBizTypeRows(distribution, overview, riskRows),
        typeShares: toTypeShares(distribution, overview),
        enterpriseRankRows: toEnterpriseRankRows(
            (overviewData && overviewData.enterpriseRankings) || [],
            distribution,
            enterpriseIndex,
            typeCounts
        ),
        // 反馈情况分析：优先反馈分析接口口径（2026-12-10），
        // 接口不可用时退回处置记录前端聚合（再无记录为 null，组件退回演示数据）
        feedback:
            toFeedbackAnalysisModel(unwrap(feedbackRes)) ||
            toFeedbackModel(disposalList, disposalData && disposalData.overview)
    }
}

/**
 * 处置状态筛选（后端已支持 status 参数，筛选在数据库执行）。
 * 'all' 不传参；'done' → closed。返回该状态下的预警行与处置行。
 * @param {string} statusCode all | pending | dispatched | done
 * @param {Object} params     通用筛选与 dataVersion
 */
export async function loadDisposalRows(statusCode, params = {}) {
    const status = statusCode === 'done' ? 'closed' : statusCode === 'all' ? undefined : statusCode
    const { list } = await fetchWarningList({ ...params, status })
    const riskRows = toRiskRows(list)
    return { riskRows, disposalRows: riskRows.map(toDisposalRow) }
}

/* ------------------------------------------------------------------ 企业画像 */

/**
 * 拉企业档案（后端契约 2026-12-09）：统一调 GET profiles?enterpriseId=...，
 * 不要把 enterpriseId 当 profiles/{id} 的路径 id 尝试（那是档案记录 id）。
 * 同企业可能有多个 codeType 的档案，按产品决策取第一条。
 */
async function fetchProfile(enterpriseId, dataVersion) {
    const listRes = unwrap(await getEnterpriseProfiles({
        enterpriseId,
        pageSize: 1,
        dataVersion
    }).catch(() => null))
    return ((listRes || {}).list || [])[0] || null
}

/**
 * 装载企业画像（抽屉打开时按需请求）
 *
 * 2026-12-10 起优先走画像聚合接口 GET profiles/{id}/detail：
 * 一次返回 profile / codes / warnings / disposals / penalties / relations /
 * regulatoryEvents / relationCounts / relatedRisks / supervision（明细集合为 {list,total}）。
 * 路径 id 是档案记录 id（清单/地图返回的 id），enterpriseId 不能直接当路径 id 用，
 * 所以先按 enterpriseId 查档案拿到记录 id，再进聚合接口。
 * 聚合接口不可用时退回旧的逐个请求路径。
 *
 * @param {Object} row         处置清单行
 * @param {string} dataVersion 同批次版本号（与主屏数据一致）
 * @returns {Promise<Object|null>} null 表示接口不可用，抽屉退回演示派生
 */
export async function loadEnterpriseProfile(row, dataVersion) {
    const enterpriseId = row && row.enterpriseId
    if (!enterpriseId) return null

    const profile = await fetchProfile(enterpriseId, dataVersion).catch(() => null)

    // 聚合接口优先：五个请求并一个
    if (profile && profile.id) {
        const detail = unwrap(
            await getEnterpriseProfileDetail(profile.id, { dataVersion }).catch(() => null)
        )
        if (detail && detail.profile) {
            return toProfileDetail({
                row,
                profile: detail.profile,
                codes: (detail.codes || {}).list || [],
                warnings: (detail.warnings || {}).list || [],
                disposals: (detail.disposals || {}).list || [],
                relations: (detail.relations || {}).list || []
            })
        }
    }

    // 聚合接口不可用 → 逐个请求（旧路径兜底）
    const [codesRes, warningsRes, disposalsRes, relationsRes] = await Promise.all([
        getEnterpriseCodes({
            enterpriseId,
            pageSize: 100,
            sortBy: 'assignedAt',
            sortDirection: 'desc',
            dataVersion
        }).catch(() => null),
        getEnterpriseWarnings({ enterpriseId, pageSize: 100, dataVersion }).catch(() => null),
        getEnterpriseDisposals({ enterpriseId, pageSize: 100, dataVersion }).catch(() => null),
        getEnterpriseRelations({ enterpriseId, pageSize: 100, dataVersion }).catch(() => null)
    ])

    const codes = ((unwrap(codesRes) || {}).list) || []
    const warnings = ((unwrap(warningsRes) || {}).list) || []
    const disposals = ((unwrap(disposalsRes) || {}).list) || []
    const relations = ((unwrap(relationsRes) || {}).list) || []

    // 各接口全空视为不可用
    if (!profile && !codes.length && !warnings.length && !disposals.length && !relations.length) return null

    return toProfileDetail({ row, profile, codes, warnings, disposals, relations })
}

/* ------------------------------------------------------------------ 预警详情补充 */

/**
 * 预警详情面板的档案、同企业预警记录与处罚明细（选中某条预警时按需请求）
 * 预警清单接口不返回嵌套档案，档案要单独查 profiles；同企业预警用 enterpriseId 查。
 * 处罚明细走独立的 penalties 接口（按 warningId 过滤，只取本条预警的处罚记录）。
 * @param {string} dataVersion 同批次版本号
 * @returns {Promise<Object|null>} { profile, records, penalties }，null 表示接口不可用
 */
export async function loadRiskDetailExtra(row, dataVersion) {
    const enterpriseId = row && row.enterpriseId
    if (!enterpriseId) return null

    // 只有处罚类预警才有处罚明细，其余类型不发这次请求
    const needPenalties = row.type === 'punish' && row.id
    const [profile, warningsRes, penaltyRes] = await Promise.all([
        fetchProfile(enterpriseId, dataVersion).catch(() => null),
        getEnterpriseWarnings({ enterpriseId, pageSize: 100, dataVersion }).catch(() => null),
        needPenalties
            ? getEnterprisePenalties({ warningId: row.id, pageSize: 100, dataVersion }).catch(() => null)
            : Promise.resolve(null)
    ])
    const list = ((unwrap(warningsRes) || {}).list) || []
    if (!profile && !list.length) return null

    return {
        profile: toRiskProfile(profile),
        records: toRiskRows(list),
        penalties: toPenaltyRecords(((unwrap(penaltyRes) || {}).list) || [])
    }
}

/** 单条预警详情（清单里已有同构字段，仅在需要刷新单条时用） */
export async function loadWarningDetail(id, params = {}) {
    const res = await getEnterpriseWarning(id, params).catch(() => null)
    const data = unwrap(res)
    return data ? toRiskRows([data])[0] : null
}
