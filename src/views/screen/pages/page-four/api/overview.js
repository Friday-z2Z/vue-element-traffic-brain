/**
 * 企业数据统揽 / 企业赋码 · 页面数据装载
 *
 * 按子页分开装载，切到哪个视图只请求该视图自己的接口，便于定位问题：
 *   loadOverviewView  统揽页 → /v1/enterprise/overview + profiles
 *   loadCodingView    赋码页 → /v1/enterprise/codes/overview + profiles
 * 两者共用：/v1/enterprise/profiles（各自请求一份）、地区树
 *
 * 行业筛选（左上「公路/运输/港航/机动车/交建」）：
 *   /v1/enterprise/overview 不接受 industryCode（会返回 UNKNOWN_QUERY_PARAMETER），
 *   而 codes/overview 与 profiles 都支持该参数，且 codes/overview 的数据集
 *   同样是 enterprise-profiles（当前档案快照），因此统揽页改用
 *   codes/overview?industryCode=xx 作为「按行业筛选后」的面板数据源。
 *   资质齐全率来自 qualifications（无行业维度），按行业筛选时显示 -。
 *
 * 全部失败（没有后端）时返回 null，页面显示空态。
 */

import {
    getEnterpriseCodesOverview,
    getEnterpriseKeyEnterprises,
    getEnterpriseOverview,
    getEnterpriseProfiles
} from '@/api/enterprise'
import { fetchRegionMap } from './adapter'
import {
    toCodingOptions,
    toCodingOverview,
    toCodingOverviewByCode,
    toCodingTrend,
    toCodeLegend,
    toDistrictDistribution,
    toDistrictTipMap,
    toDistrictValueMap,
    toEmployment,
    toEnterprisePoints,
    toEnterpriseTypes,
    toInsight,
    toKeyEnterprises,
    toOverviewFloating,
    toRedEnterprises,
    toRedYellowDistricts,
    toScale,
    toStayRows
} from './adapter-overview'

const PAGE_SIZE = 100

const unwrap = res => (res && res.data ? res.data : null)
const metaOf = (res, key) => (res && res.meta && res.meta[key]) || ''

/**
 * 前端码体系 value → 接口 codeType 枚举（后端是驼峰命名）。
 * 注意：传 'port-safety' 这类前端内部写法会返回 INVALID_codeType。
 */
export const CODE_TYPE_QUERY = {
    'port-safety': 'portSafety',
    dangerous: 'dangerousTransport',
    'construction-credit': 'constructionCredit',
    repair: 'repair'
}

/**
 * 按码体系重新取赋码总览（切换「港口安全码 / 危运码 / 交建信用码 / 维修码」时调用）
 *
 * 全量 codes/overview 只给红黄蓝绿计数；整改完成率 / 待复核 / 平均滞留
 * 需要带 codeType 重新请求才有按码体系口径的值。
 *
 * @param {string} codeType 前端码体系 value（内部转驼峰枚举）
 * @param {Object} params   通用筛选
 * @returns {Promise<Object|null>} { overview, asOfDate }；接口不可用返回 null
 */
export async function loadCodingCodeOverview(codeType, params = {}) {
    const queryCode = CODE_TYPE_QUERY[codeType]
    if (!queryCode) return null
    const res = await getEnterpriseCodesOverview({ ...params, codeType: queryCode }).catch(() => null)
    const data = unwrap(res)
    if (!data) return null
    const rawOverview = data.overview || {}
    return {
        overview: toCodingOverview(rawOverview, [], metaOf(res, 'asOfDate')),
        // 地图码色图例：必须用该码体系自己的红黄蓝绿计数。
        // 之前固定用全量 codes/overview（104 家），而面板/点位已是码体系口径（12 家），数字对不上。
        legend: toCodeLegend(rawOverview),
        asOfDate: metaOf(res, 'asOfDate')
    }
}

/**
 * 拉档案清单（后端无页数上限：翻页至 total 取完，聚合不再受截断影响）
 */
async function fetchProfileList(params) {
    const first = await getEnterpriseProfiles({ page: 1, pageSize: PAGE_SIZE, ...params })
    const data = unwrap(first)
    if (!data) return { list: [], meta: (first && first.meta) || null }

    const dataVersion = (first.meta && first.meta.dataVersion) || undefined
    let list = data.list || []
    const total = Number(data.total) || list.length
    let page = 1

    while (list.length < total) {
        page += 1
        // eslint-disable-next-line no-await-in-loop
        const next = await getEnterpriseProfiles({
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

/**
 * 统揽页面板数据（核心洞察 / 区县分布 / 企业类型 / 规模 / 就业 / 重点企业 / 图例 / 浮层 / 点位）
 * panel 与 /v1/enterprise/overview 的 profiles 结构一致（dataset=enterprise-profiles），
 * 因此 codes/overview 的返回可直接传入。
 *
 * 2026-12-10 后端修复说明后，panel 顶层新增 capitalBuckets / employeeComparison /
 * yearOnYear / codeTrend，直接透传给适配层（两个数据源的组结构一致）。
 * keyList 为重点企业清单接口（profiles/key-enterprises）返回的列表，优先于档案清单。
 */
function buildOverview(panel, qualifications, profileList, asOfDate, dataState, regionMap, keyList) {
    const ov = (panel && panel.overview) || {}
    const distribution = (panel && panel.distribution) || {}
    const districtRows = toDistrictDistribution(distribution, ov, regionMap)

    return {
        insight: toInsight(panel, qualifications),
        districtRows,
        enterpriseTypes: toEnterpriseTypes(distribution, ov),
        scale: toScale(distribution, ov, profileList, panel && panel.capitalBuckets),
        employment: toEmployment(profileList, panel && panel.employeeComparison),
        keyEnterprises: toKeyEnterprises(
            keyList && keyList.length ? keyList : profileList
        ),
        legend: toCodeLegend(ov),
        floating: {
            count: toOverviewFloating(ov, distribution, 'count'),
            type: toOverviewFloating(ov, distribution, 'type'),
            risk: toOverviewFloating(ov, distribution, 'risk')
        },
        // 地图：区县 → 企业数（填色、悬浮提示、图例色阶共用）
        districtValueMap: toDistrictValueMap(districtRows),
        // 地图区县悬浮提示（企业数 / 预警数）
        districtTipMap: toDistrictTipMap(distribution, ov, regionMap),
        points: toEnterprisePoints(profileList, asOfDate),
        asOfDate,
        dataState
    }
}

/**
 * 装载「企业数据统揽」子页
 *
 * 只请求统揽页自己要用的接口：
 *   /v1/enterprise/overview        统揽面板（profiles + qualifications）
 *   /v1/enterprise/profiles        档案清单（规模构成 / 就业 / 重点企业 / 点位）
 *   /v1/enterprise/codes/overview  仅当带 industryCode 时，作为行业筛选后的面板数据源
 *   GET /link/regions 之类地区树   区县代码 → 中文名
 *
 * @param {Object} params 通用筛选（year/month/asOfDate/regionCode…）与 industryCode
 * @returns {Promise<Object|null>} null 表示接口不可用
 */
/**
 * 装载「企业数据统揽」子页
 *
 * 只请求统揽页自己要用的接口：
 *   /v1/enterprise/overview        统揽面板（profiles + qualifications）
 *   /v1/enterprise/profiles        档案清单（规模构成 / 就业 / 重点企业 / 点位）
 *   /v1/enterprise/codes/overview  行业筛选后的面板数据源
 *   /v1/enterprise/profiles/key-enterprises  重点企业清单
 *   GET /link/regions 之类地区树   区县代码 → 中文名
 *
 * 行业筛选（左上「公路/运输/港航/机动车/交建」）2026-12-10 对齐实测口径：
 *   条线取值分散在两个维度，由 industry.js 的 query 给出——
 *   公路/港航 → industryCode；运输/机动车/交建 → businessType。
 *   overview 本体不接受行业参数，统一用 codes/overview?query（同一 dataset）作筛选后的面板数据源。
 *   qualifications 没有行业维度，按行业筛选时显示 -。
 *
 * @param {Object} params 通用筛选（year/month/asOfDate/regionCode…）与 industryCode / businessType
 * @returns {Promise<Object|null>} null 表示接口不可用
 */
export async function loadOverviewView(params = {}) {
    const { industryCode = '', businessType = '', ...baseParams } = params
    const hasIndustry = !!(industryCode || businessType)
    const industryQuery = industryCode
        ? { industryCode }
        : (businessType ? { businessType } : {})

    // 行业筛选的两份请求与首屏请求并行发出，避免多一轮往返
    const industryOverviewReq = hasIndustry
        ? getEnterpriseCodesOverview({ ...baseParams, ...industryQuery }).catch(() => null)
        : Promise.resolve(null)
    const industryProfileReq = hasIndustry
        ? fetchProfileList({ ...baseParams, ...industryQuery }).catch(() => ({ list: [], meta: null }))
        : Promise.resolve(null)

    const [overviewRes, profileRes, industryOverviewRes, industryProfileRes, regionMap, keyRes] = await Promise.all([
        getEnterpriseOverview({ ...baseParams }).catch(() => null),
        fetchProfileList({ ...baseParams }).catch(() => ({ list: [], meta: null })),
        industryOverviewReq,
        industryProfileReq,
        // 区县维度键为 regionCode，需要地区树把代码翻译成中文名（后端契约 B1）
        fetchRegionMap(),
        // 重点企业清单（按企业去重，红码优先，其次黄码，再按停留天数倒序；支持行业筛选）
        hasIndustry
            ? getEnterpriseKeyEnterprises({ ...baseParams, ...industryQuery, page: 1, pageSize: 30 }).catch(() => null)
            : getEnterpriseKeyEnterprises({ ...baseParams, page: 1, pageSize: 30 }).catch(() => null)
    ])

    const overviewData = unwrap(overviewRes)
    const profileList = (profileRes && profileRes.list) || []
    const industryPanel = unwrap(industryOverviewRes)
    const industryProfileList = (industryProfileRes && industryProfileRes.list) || []
    const keyList = (unwrap(keyRes) && unwrap(keyRes).list) || []

    // 基础请求与行业请求都拿不到，才算后端不可用
    if (!overviewData && !profileList.length && !industryPanel && !industryProfileList.length) return null

    const profilePanel = (overviewData && overviewData.profiles) || null
    const qualPanel = (overviewData && overviewData.qualifications) || null
    // 发布批次截止日：停留天数等快照推算统一用它作截止日（无批次时退回今天）
    const overviewAsOfDate = metaOf(overviewRes, 'asOfDate')

    // 行业请求整体失败（没面板也没清单）时回退全市，避免整页空掉
    const industryFailed = hasIndustry && !industryPanel && !industryProfileList.length
    const useIndustry = hasIndustry && !industryFailed

    const overviewPanel = useIndustry ? industryPanel : profilePanel
    const overviewProfileList = useIndustry ? industryProfileList : profileList
    // qualifications 没有行业维度，按行业筛选时资质齐全率显示 -
    const overviewQualifications = useIndustry ? null : qualPanel
    const overviewDataState = useIndustry
        ? (metaOf(industryOverviewRes, 'dataState') || 'NO_DATA')
        : (metaOf(overviewRes, 'dataState') || 'NO_DATA')

    return {
        view: 'overview',
        dataVersion: metaOf(overviewRes, 'dataVersion') || metaOf(industryOverviewRes, 'dataVersion'),
        profileList,
        industryCode,
        // 行业筛选实际传参（industryCode 或 businessType，由 industry.js 的 query 决定）
        industryQuery,
        overview: buildOverview(
            overviewPanel,
            overviewQualifications,
            overviewProfileList,
            overviewAsOfDate,
            overviewDataState,
            regionMap,
            keyList
        ),
        // 供切换行业时复用，不必重新请求首屏接口
        scope: baseParams
    }
}

/**
 * 装载「企业赋码」子页
 *
 * 只请求赋码页自己要用的接口：
 *   /v1/enterprise/codes/overview  码色总览 / 码类分布 / 趋势
 *   /v1/enterprise/profiles        红码清单 / 停留排行 / 点位
 *   GET /link/regions 之类地区树   区县代码 → 中文名
 *
 * 赋码页不受左上行业筛选影响（口径为当前档案快照全量）。
 *
 * @param {Object} params 通用筛选（year/month/asOfDate/regionCode…）
 * @returns {Promise<Object|null>} null 表示接口不可用
 */
export async function loadCodingView(params = {}) {
    const baseParams = { ...params }
    // 赋码页不受左上行业筛选影响（两种行业参数都剥掉）
    delete baseParams.industryCode
    delete baseParams.businessType

    const [codeRes, profileRes, regionMap] = await Promise.all([
        getEnterpriseCodesOverview({ ...baseParams }).catch(() => null),
        fetchProfileList({ ...baseParams }).catch(() => ({ list: [], meta: null })),
        fetchRegionMap()
    ])

    const codeData = unwrap(codeRes)
    const profileList = (profileRes && profileRes.list) || []

    // 两个来源全空视为后端不可用
    if (!codeData && !profileList.length) return null

    const codeOverview = (codeData && codeData.overview) || {}
    const codeDistribution = (codeData && codeData.distribution) || {}
    const codingDistrictRows = toDistrictDistribution(codeDistribution, codeOverview, regionMap)
    const codeAsOfDate = metaOf(codeRes, 'asOfDate')

    return {
        view: 'coding',
        dataVersion: metaOf(codeRes, 'dataVersion'),
        profileList,
        coding: {
            options: toCodingOptions(codeDistribution, codeOverview, profileList),
            legend: toCodeLegend(codeOverview),
            // 各码类的红黄绿数：优先 codeType 分组自带计数（接口口径），缺时退回清单聚合
            overviewByCode: toCodingOverviewByCode(codeDistribution, profileList, codeAsOfDate),
            // 顶部选中码类的总览：优先接口口径，接口没有红黄绿数时退回清单聚合
            // 平均滞留由档案 codeSince 推算，需一并传入清单与统计截止日
            overview: toCodingOverview(codeOverview, profileList, codeAsOfDate),
            // 近30日趋势：优先 codeTrend（日粒度，null 为断点），旧 trend（月快照）兜底
            trend: toCodingTrend(codeData && (codeData.codeTrend || codeData.trend)),
            redEnterprises: toRedEnterprises(profileList, codeAsOfDate),
            stayRows: toStayRows(profileList, profileList.length, codeAsOfDate),
            districts: toRedYellowDistricts(codeDistribution, codeOverview, profileList, regionMap),
            districtRows: codingDistrictRows,
            districtValueMap: toDistrictValueMap(codingDistrictRows),
            districtTipMap: toDistrictTipMap(codeDistribution, codeOverview, regionMap),
            points: toEnterprisePoints(profileList, codeAsOfDate),
            asOfDate: codeAsOfDate,
            dataState: metaOf(codeRes, 'dataState') || 'NO_DATA'
        },
        scope: baseParams
    }
}

/**
 * 只重装「统揽」面板（切换左上行业时调用）
 * 数据源：codes/overview?query + profiles?query（query 为 industryCode 或 businessType）
 * @param {Object} industryQuery 行业筛选参数（industry.js 的 query，如 {industryCode:'road'}）
 * @param {Object} params 通用筛选
 * @returns {Promise<Object|null>} 统揽面板；接口不可用返回 null
 */
export async function loadIndustryOverview(industryQuery, params = {}) {
    const query = industryQuery || {}
    if (!query.industryCode && !query.businessType) return null

    const [overviewRes, profileRes, regionMap] = await Promise.all([
        getEnterpriseCodesOverview({ ...params, ...query }).catch(() => null),
        fetchProfileList({ ...params, ...query }).catch(() => ({ list: [], meta: null })),
        fetchRegionMap()
    ])

    const panel = unwrap(overviewRes)
    const profileList = (profileRes && profileRes.list) || []
    if (!panel && !profileList.length) return null

    return buildOverview(
        panel,
        null,
        profileList,
        metaOf(overviewRes, 'asOfDate'),
        metaOf(overviewRes, 'dataState') || 'NO_DATA',
        regionMap
    )
}

/** 行业面板的空态（接口不可用且无清单时使用，避免沿用上一行业的数据） */
export function emptyIndustryOverview() {
    return buildOverview(null, null, [], '', 'NO_DATA', {})
}
