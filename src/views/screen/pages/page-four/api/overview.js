/**
 * 企业数据统揽 / 企业赋码 · 页面数据装载
 *
 * 一次装载出两个子页要用的数据：
 *   /v1/enterprise/overview        统揽页（profiles + qualifications 两组）
 *   /v1/enterprise/codes/overview  赋码页（码色与区域分布）
 *   /v1/enterprise/profiles        档案清单（重点企业、红码清单、规模构成、点位）
 *
 * 全部失败（没有后端）时返回 null，页面显示空态。
 */

import {
    getEnterpriseCodesOverview,
    getEnterpriseOverview,
    getEnterpriseProfiles
} from '@/api/enterprise'
import {
    fetchRegionMap,
    toCodingOptions,
    toCodingOverview,
    toCodingOverviewByCode,
    toCodingTrend,
    toCodeLegend,
    toDistrictDistribution,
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
 * 装载统揽 + 赋码两个子页的数据
 * @param {Object} params 通用筛选（year/month/asOfDate/regionCode…）
 * @returns {Promise<Object|null>} null 表示接口不可用
 */
export async function loadOverviewCodingData(params = {}) {
    const [overviewRes, codeRes, profileRes, regionMap] = await Promise.all([
        getEnterpriseOverview({ ...params }).catch(() => null),
        getEnterpriseCodesOverview({ ...params }).catch(() => null),
        fetchProfileList({ ...params }).catch(() => ({ list: [], meta: null })),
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
    const profileOverview = (profilePanel && profilePanel.overview) || {}
    const profileDistribution = (profilePanel && profilePanel.distribution) || {}

    const districtRows = toDistrictDistribution(profileDistribution, profileOverview, regionMap)

    // 发布批次截止日：停留天数等快照推算统一用它作截止日（无批次时退回今天）
    const overviewAsOfDate = (overviewRes && overviewRes.meta && overviewRes.meta.asOfDate) || ''
    const codeAsOfDate = (codeRes && codeRes.meta && codeRes.meta.asOfDate) || ''

    const overview = {
        insight: toInsight(profilePanel, qualPanel),
        districtRows,
        enterpriseTypes: toEnterpriseTypes(profileDistribution, profileOverview),
        scale: toScale(profileDistribution, profileOverview, profileList),
        employment: toEmployment(profileList),
        keyEnterprises: toKeyEnterprises(profileList),
        legend: toCodeLegend(profileOverview),
        floating: {
            count: toOverviewFloating(profileOverview, profileDistribution, 'count'),
            type: toOverviewFloating(profileOverview, profileDistribution, 'type'),
            risk: toOverviewFloating(profileOverview, profileDistribution, 'risk')
        },
        // 地图：区县 → 企业数（填色、悬浮提示、图例色阶共用）
        districtValueMap: toDistrictValueMap(districtRows),
        points: toEnterprisePoints(profileList, overviewAsOfDate),
        asOfDate: overviewAsOfDate,
        dataState: (overviewRes && overviewRes.meta && overviewRes.meta.dataState) || 'NO_DATA'
    }

    /* ---------------- 企业赋码 ---------------- */

    const codeOverview = (codeData && codeData.overview) || {}
    const codeDistribution = (codeData && codeData.distribution) || {}
    const codingDistrictRows = toDistrictDistribution(codeDistribution, codeOverview, regionMap)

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
        points: toEnterprisePoints(profileList, codeAsOfDate),
        asOfDate: codeAsOfDate,
        dataState: (codeRes && codeRes.meta && codeRes.meta.dataState) || 'NO_DATA'
    }

    return {
        dataVersion: (overviewRes && overviewRes.meta && overviewRes.meta.dataVersion) || '',
        profileList,
        overview,
        coding
    }
}
