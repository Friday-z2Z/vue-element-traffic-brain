/**
 * 企业数据统揽 / 企业赋码 · 页面数据装载
 *
 * 一次装载出两个子页要用的数据：
 *   /v1/enterprise/overview        统揽页（profiles + qualifications 两组）
 *   /v1/enterprise/codes/overview  赋码页（码色与区域分布）
 *   /v1/enterprise/profiles        档案清单（重点企业、红码清单、规模构成、点位）
 *
 * 行业筛选（左上「公路/运输/港航/机动车/交建」）：
 *   /v1/enterprise/overview 不接受 industryCode（会返回 UNKNOWN_QUERY_PARAMETER），
 *   而 codes/overview 与 profiles 都支持该参数，且 codes/overview 的数据集
 *   同样是 enterprise-profiles（当前档案快照），因此统揽页改用
 *   codes/overview?industryCode=xx 作为「按行业筛选后」的面板数据源。
 *   资质齐全率来自 qualifications（无行业维度），按行业筛选时显示 —。
 *
 * 全部失败（没有后端）时返回 null，页面显示空态。
 */

import {
    getEnterpriseCodesOverview,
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
 */
function buildOverview(panel, qualifications, profileList, asOfDate, dataState, regionMap) {
    const ov = (panel && panel.overview) || {}
    const distribution = (panel && panel.distribution) || {}
    const districtRows = toDistrictDistribution(distribution, ov, regionMap)

    return {
        insight: toInsight(panel, qualifications),
        districtRows,
        enterpriseTypes: toEnterpriseTypes(distribution, ov),
        scale: toScale(distribution, ov, profileList),
        employment: toEmployment(profileList),
        keyEnterprises: toKeyEnterprises(profileList),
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
 * 装载统揽 + 赋码两个子页的数据
 * @param {Object} params 通用筛选（year/month/asOfDate/regionCode…）与 industryCode
 * @returns {Promise<Object|null>} null 表示接口不可用
 */
export async function loadOverviewCodingData(params = {}) {
    const { industryCode = '', ...baseParams } = params

    // 行业筛选的两份请求与首屏请求并行发出，避免多一轮往返
    const industryOverviewReq = industryCode
        ? getEnterpriseCodesOverview({ ...baseParams, industryCode }).catch(() => null)
        : Promise.resolve(null)
    const industryProfileReq = industryCode
        ? fetchProfileList({ ...baseParams, industryCode }).catch(() => ({ list: [], meta: null }))
        : Promise.resolve(null)

    const [overviewRes, codeRes, profileRes, industryOverviewRes, industryProfileRes, regionMap] = await Promise.all([
        getEnterpriseOverview({ ...baseParams }).catch(() => null),
        getEnterpriseCodesOverview({ ...baseParams }).catch(() => null),
        fetchProfileList({ ...baseParams }).catch(() => ({ list: [], meta: null })),
        industryOverviewReq,
        industryProfileReq,
        // 区县维度键为 regionCode，需要地区树把代码翻译成中文名（后端契约 B1）
        fetchRegionMap()
    ])

    const overviewData = unwrap(overviewRes)
    const codeData = unwrap(codeRes)
    const profileList = (profileRes && profileRes.list) || []

    // 三个来源全空视为后端不可用
    if (!overviewData && !codeData && !profileList.length) return null

    /* ---------------- 企业数据统揽 ---------------- */

    const profilePanel = (overviewData && overviewData.profiles) || null
    const qualPanel = (overviewData && overviewData.qualifications) || null

    // 发布批次截止日：停留天数等快照推算统一用它作截止日（无批次时退回今天）
    const overviewAsOfDate = metaOf(overviewRes, 'asOfDate')

    /* ---------------- 企业赋码 ---------------- */

    const codeOverview = (codeData && codeData.overview) || {}
    const codeDistribution = (codeData && codeData.distribution) || {}
    const codingDistrictRows = toDistrictDistribution(codeDistribution, codeOverview, regionMap)
    const codeAsOfDate = metaOf(codeRes, 'asOfDate')

    /* ---------------- 行业筛选后的统揽面板 ---------------- */

    const industryPanel = unwrap(industryOverviewRes)
    const industryProfileList = (industryProfileRes && industryProfileRes.list) || []
    // 行业请求整体失败（没面板也没清单）时回退全市，避免整页空掉
    const industryFailed = !!industryCode && !industryPanel && !industryProfileList.length
    const useIndustry = !!industryCode && !industryFailed

    const overviewPanel = useIndustry ? industryPanel : profilePanel
    const overviewProfileList = useIndustry ? industryProfileList : profileList
    // qualifications 没有行业维度，按行业筛选时资质齐全率显示 —
    const overviewQualifications = useIndustry ? null : qualPanel
    const overviewDataState = useIndustry
        ? (metaOf(industryOverviewRes, 'dataState') || 'NO_DATA')
        : (metaOf(overviewRes, 'dataState') || 'NO_DATA')

    const overview = buildOverview(
        overviewPanel,
        overviewQualifications,
        overviewProfileList,
        overviewAsOfDate,
        overviewDataState,
        regionMap
    )

    const coding = {
        options: toCodingOptions(codeDistribution, codeOverview, profileList),
        legend: toCodeLegend(codeOverview),
        // 各码类的红黄绿数：优先 codeType 分组自带计数（接口口径），缺时退回清单聚合
        overviewByCode: toCodingOverviewByCode(codeDistribution, profileList),
        // 顶部选中码类的总览：优先接口口径，接口没有红黄绿数时退回清单聚合
        overview: toCodingOverview(codeOverview),
        trend: toCodingTrend(codeData && codeData.trend),
        redEnterprises: toRedEnterprises(profileList, codeAsOfDate),
        stayRows: toStayRows(profileList, 6, codeAsOfDate),
        districts: toRedYellowDistricts(codeDistribution, codeOverview, profileList, regionMap),
        districtRows: codingDistrictRows,
        districtValueMap: toDistrictValueMap(codingDistrictRows),
        districtTipMap: toDistrictTipMap(codeDistribution, codeOverview, regionMap),
        points: toEnterprisePoints(profileList, codeAsOfDate),
        asOfDate: codeAsOfDate,
        dataState: metaOf(codeRes, 'dataState') || 'NO_DATA'
    }

    return {
        dataVersion: metaOf(overviewRes, 'dataVersion'),
        profileList,
        industryCode,
        overview,
        coding,
        // 供切换行业时复用，不必重新请求首屏三个接口
        scope: baseParams
    }
}

/**
 * 只重装「统揽」面板（切换左上行业时调用）
 * 数据源：codes/overview?industryCode=xx + profiles?industryCode=xx
 * @param {string} industryCode 行业码（road / transport / port / vehicle / construction）
 * @param {Object} params 通用筛选
 * @returns {Promise<Object|null>} 统揽面板；接口不可用返回 null
 */
export async function loadIndustryOverview(industryCode, params = {}) {
    if (!industryCode) return null

    const [overviewRes, profileRes, regionMap] = await Promise.all([
        getEnterpriseCodesOverview({ ...params, industryCode }).catch(() => null),
        fetchProfileList({ ...params, industryCode }).catch(() => ({ list: [], meta: null })),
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
