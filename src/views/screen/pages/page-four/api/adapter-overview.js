/**
 * 企业数据统揽 / 企业赋码 · 字段适配层
 *
 * 数据源：
 *   /v1/enterprise/overview        四组统计（profiles / qualifications / warnings / disposals）
 *   /v1/enterprise/codes/overview  码色与区域分布
 *   /v1/enterprise/profiles        档案清单（含码色、注册资本、经营状态、经纬度）
 *
 * ⚠️ 盲接待核对（没有后端，以下为按文档推断、联调时需复核）：
 *   1. distribution 的键是动态维度名，这里用 pickDimension 精确匹配 + 包含匹配；
 *      匹配不到时对应面板返回空，不回填演示值。
 *   2. codeType 的取值文档未给枚举，按关键词（港口/危运/交建/维修）归类到四个码类，
 *      归不上的用原值展示，不丢数据。
 *   3. 以下指标接口没有对应字段，一律返回空（页面显示「—」），不编造：
 *      平均滞留天数、整改完成率、待复核家数、区县环比趋势。
 *   4. 注册资本分档、经营正常率、资质齐全率是前端推算口径，代码内已标注。
 *   5. trend 数组项文档只声明了 dimension（统计周期），红黄码数值字段名未给出，
 *      按 redCount/yellowCount/red/yellow 候选键取，联调需确认。
 */

import {
    CODE_COLOR_HEX,
    CODE_COLOR_LABEL,
    CODE_TYPE_RULES,
    bizTypeLabel,
    fullDistrict,
    isKnownCodeType,
    normalizeDistrict,
    operatingStatusLabel,
    resolveBizType,
    resolveCodeType
} from './enums'
import { daysFromToday, formatDate, itemValue, pickDimension } from './adapter'

/* ------------------------------------------------------------------ 基础工具 */

const num = value => {
    const parsed = Number(value)
    return isNaN(parsed) ? 0 : parsed
}

const format = value => num(value).toLocaleString('en-US')

const EMPTY = '-'

/** 码色 → 组件 tone（组件的 tone 命名沿用原型：黄码叫 orange） */
const TONE = {
    red: 'red',
    yellow: 'orange',
    blue: 'blue',
    green: 'green'
}

/** 码色停留天数：当前码色起始日 → 截止日（有发布批次用 meta.asOfDate，否则至今） */
function dwellDays(codeSince, asOfDate) {
    const text = formatDate(codeSince)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return 0
    const end = formatDate(asOfDate)
    if (/^\d{4}-\d{2}-\d{2}$/.test(end)) {
        return Math.max(0, Math.round((new Date(`${end}T00:00:00`) - new Date(`${text}T00:00:00`)) / 86400000))
    }
    return Math.max(0, -daysFromToday(text))
}

/** 同比文案：接口 yearOnYear 有值才显示，没有就留空 */
function trendText(yearOnYear, key, unit = '%') {
    const value = num((yearOnYear || {})[key])
    if (!value) return ''
    return `${value >= 0 ? '↑' : '↓'} 同比${value >= 0 ? '+' : ''}${value}${unit}`
}

/* ------------------------------------------------------------------ 企业数据统揽 */

/**
 * 核心洞察：4 个指标 + 细分类型分布
 *
 * 口径说明（2026-12-10 后端修复说明后更新）：
 *   注册企业 = overview.enterpriseCount
 *   从业人员 = overview.employeeCount（接口单位「人」，原型单位「万人」，这里换算）
 *   经营正常率 = 优先接口 overview.normalOperatingRate；缺时退回 distribution 经营状态维度推算
 *   资质齐全率 = 优先接口 overview.qualificationCompleteRate（口径：qualificationAssessedCount
 *               为分母）；缺时退回 qualifications.overview (total − disabledCount) / total
 *   同比 = codes/overview 的 yearOnYear（历史批次缺失时为 null，trendText 返回空串）
 */
export function toInsight(panel, qualifications) {
    const ov = (panel && panel.overview) || {}
    const qualOv = (qualifications && qualifications.overview) || {}
    const distribution = (panel && panel.distribution) || {}
    const yearOnYear = (panel && panel.yearOnYear) || {}
    const total = num(ov.enterpriseCount)

    // 经营状态维度 → 正常占比
    const statusGroups = pickDimension(distribution, ['operatingStatus', 'operateStatus'])
    // 后端 operatingStatus 返回英文 code（normal），中文关键词与英文都要命中
    const normalKeys = ['正常', '在营', '营业', '存续', 'normal']
    let normalRate = ''
    if (statusGroups.length) {
        const sum = statusGroups.reduce((acc, item) => acc + itemValue(item, total), 0)
        const normal = statusGroups
            .filter(item => normalKeys.some(key => String(item.dimension || '').indexOf(key) > -1))
            .reduce((acc, item) => acc + itemValue(item, total), 0)
        normalRate = sum ? ((normal / sum) * 100).toFixed(1) : ''
    }
    // 接口口径优先：null 显示「—」，0 正常展示（后端约定）
    if (ov.normalOperatingRate != null) {
        normalRate = num(ov.normalOperatingRate).toFixed(1)
    }

    // 资质齐全率：优先接口口径（qualificationAssessedCount 分母）
    let qualRate = ''
    if (ov.qualificationCompleteRate != null) {
        qualRate = num(ov.qualificationCompleteRate).toFixed(1)
    } else {
        const qualTotal = num(qualOv.total)
        qualRate = qualTotal ? (((qualTotal - num(qualOv.disabledCount)) / qualTotal) * 100).toFixed(1) : ''
    }

    const employees = num(ov.employeeCount)

    const categories = pickDimension(distribution, [
        'businessType', 'industryName', 'industry', 'enterpriseType'
    ])
        .map(item => ({
            key: String(item.dimension || ''),
            label: bizTypeLabel(item.dimension) || '未分类',
            value: itemValue(item, total),
            unit: '家'
        }))
        .filter(item => item.label && item.label !== '未分类')
        .sort((a, b) => b.value - a.value)

    return {
        stats: [
            {
                key: 'registered',
                label: '注册企业',
                value: format(total),
                unit: '家',
                trend: trendText(yearOnYear, 'enterpriseCount')
            },
            {
                key: 'employees',
                label: '从业人员',
                value: employees ? (employees / 10000).toFixed(2) : '0',
                unit: '万人',
                trend: trendText(yearOnYear, 'employeeCount')
            },
            {
                key: 'normal-rate',
                label: '经营正常率',
                value: normalRate || EMPTY,
                unit: normalRate ? '%' : '',
                trend: ''
            },
            {
                key: 'qualification-rate',
                label: '资质齐全率',
                value: qualRate || EMPTY,
                unit: qualRate ? '%' : '',
                trend: ''
            }
        ],
        categories
    }
}

/**
 * 区县企业分布
 * 后端契约 B1：/overview 的 profiles.distribution 固定六维度，区县维度键为 regionCode
 * （dimension 是区县代码），中文名用地区树 code/name 映射（regionMap）。
 * 区县环比趋势接口没有对应字段，trend 返回空串，组件不渲染该列。
 */
export function toDistrictDistribution(distribution, overview, regionMap = {}) {
    const total = num((overview || {}).enterpriseCount)
    const groups = pickDimension(distribution, ['regionCode', 'regionName', 'region', 'district', 'area', 'county'])
    return groups
        .map(item => {
            const dim = String(item.dimension || '')
            return {
                name: fullDistrict(regionMap[dim] || dim),
                value: itemValue(item, total),
                trend: '',
                tone: 'up'
            }
        })
        .filter(item => item.name)
        .sort((a, b) => b.value - a.value)
        .map((item, index) => ({ ...item, rank: index + 1 }))
}

/** 企业类型占比：distribution 业务分类维度（配色取原型 CATS 的五个分类色） */
export function toEnterpriseTypes(distribution, overview) {
    // 与组件原 data.js 的色板保持一致，UI 图样式不变
    const colors = ['#2fbe8b', '#12b36b', '#63c8f5', '#ff8a3d', '#2b7cf3']
    const total = num((overview || {}).enterpriseCount)
    const groups = pickDimension(distribution, [
        'businessType', 'industryName', 'industry', 'enterpriseType'
    ])

    const types = groups
        .map((item, index) => ({
            name: bizTypeLabel(item.dimension) || '未分类',
            value: itemValue(item, total),
            color: colors[index % colors.length]
        }))
        .filter(item => item.name && item.name !== '未分类')
        .sort((a, b) => b.value - a.value)

    const sum = types.reduce((acc, item) => acc + item.value, 0)
    return {
        total: total || sum,
        types
    }
}

/**
 * 企业规模构成
 *
 * 经营状态：distribution 的 operatingStatus 维度（overview.normalOperatingRate 只供核心洞察）
 * 注册资本：优先接口 capitalBuckets[].label/total/share（2026-12-10 新增，金额边界单位元）；
 *          接口没给时退回档案清单按注册资本分档的前端口径
 */
export function toScale(distribution, overview, profileList, capitalBuckets) {
    const total = num((overview || {}).enterpriseCount)
    const toneMap = {
        正常: 'normal',
        在营: 'normal',
        营业: 'normal',
        存续: 'normal',
        停业: 'closed',
        歇业: 'closed',
        注销: 'canceling',
        注销中: 'canceling'
    }

    const statusGroups = pickDimension(distribution, ['operatingStatus', 'operateStatus'])
    const statusStats = statusGroups
        .map(item => {
            const label = operatingStatusLabel(item.dimension)
            return {
                key: String(item.dimension || ''),
                label,
                value: format(itemValue(item, total)),
                unit: '家',
                tone: toneMap[label] || 'normal'
            }
        })
        .filter(item => item.label)

    // 注册资本分档：优先接口 capitalBuckets（按返回档位绘制，金额边界含下限不含上限）
    const apiBuckets = Array.isArray(capitalBuckets) ? capitalBuckets : []
    let capitalScales
    if (apiBuckets.length) {
        capitalScales = apiBuckets.map((bucket, index) => ({
            key: String(bucket.dimension || bucket.label || index),
            label: String(bucket.label || bucket.dimension || ''),
            value: num(bucket.total)
        })).filter(item =>
            item.label &&
            // 原型只有五个注册资本档位；后端会附带 unknown 演示档位，0 家时剔除
            // （避免空轨道整行露出，看着像一根突出的满宽条）
            !(item.key === 'unknown' && !item.value)
        )
    }
    if (!capitalScales || !capitalScales.length) {
        // 前端口径兜底：接口未提供分档维度时按档案清单分档统计
        const buckets = [
            { key: 'over5000', label: '5000万以上', min: 50000000 },
            { key: '2000to5000', label: '2000-5000万', min: 20000000, max: 50000000 },
            { key: '1000to2000', label: '1000-2000万', min: 10000000, max: 20000000 },
            { key: '500to1000', label: '500-1000万', min: 5000000, max: 10000000 },
            { key: 'under500', label: '500万以下', max: 5000000 }
        ]
        const counts = buckets.map(() => 0)
        ;(profileList || []).forEach(dto => {
            const capital = num(dto.registeredCapital)
            if (!capital) return
            const index = buckets.findIndex(bucket => {
                const aboveMin = bucket.min === undefined || capital >= bucket.min
                const belowMax = bucket.max === undefined || capital < bucket.max
                return aboveMin && belowMax
            })
            if (index > -1) counts[index] += 1
        })
        capitalScales = buckets.map((bucket, index) => ({
            key: bucket.key,
            label: bucket.label,
            value: counts[index]
        }))
    }

    return { statusStats, capitalScales }
}

/** 行业门类中文名（employeeComparison 的 dimension：road/water/rail/air/postal） */
const INDUSTRY_LABEL = {
    road: '公路',
    water: '水运',
    rail: '铁路',
    air: '航空',
    postal: '邮政'
}

/**
 * 从业人员总数统计（按行业 × 本期/上年同期）
 *
 * 优先接口 employeeComparison[].dimension/current/previous（单位人，2026-12-10 新增），
 * 换算成千人；previous 有 null 的行业不伪造，整条线全部为 null 时返回空数组
 * （组件只画一组柱）。接口没给时退回档案清单按业务分类聚合的旧口径。
 */
export function toEmployment(profileList, employeeComparison) {
    const comparison = Array.isArray(employeeComparison) ? employeeComparison : []
    if (comparison.length) {
        const toK = value => Number((num(value) / 1000).toFixed(2))
        const categories = comparison.map(item => INDUSTRY_LABEL[item.dimension] || String(item.dimension || ''))
        const current = comparison.map(item => toK(item.current))
        const previous = comparison.map(item => (item.previous != null ? toK(item.previous) : null))
        return {
            categories,
            current,
            // 整条上年线都没有可比值时不渲染该系列（组件按空数组过滤）
            previous: previous.every(value => value === null) ? [] : previous
        }
    }

    const agg = {}
    ;(profileList || []).forEach(dto => {
        const name = bizTypeLabel(dto.businessType) || '未分类'
        agg[name] = (agg[name] || 0) + num(dto.employeeCount)
    })
    const categories = Object.keys(agg)
    return {
        categories,
        // 人 → 千人，保留 2 位（企业数少时 1 位会全部变成 0）
        current: categories.map(name => Number((agg[name] / 1000).toFixed(2))),
        previous: []
    }
}

/**
 * 重点企业清单
 * 取档案清单前 N 条；码色用于右侧标签，法人用于搜索。
 */
export function toKeyEnterprises(profileList, limit = 30) {
    return (profileList || [])
        .slice(0, limit)
        .map((dto, index) => {
            const color = dto.codeColor || ''
            return {
                key: String(dto.enterpriseId || dto.id || index),
                enterpriseId: dto.enterpriseId || '',
                name: dto.enterpriseName || dto.name || '',
                district: fullDistrict(dto.regionName),
                category: bizTypeLabel(dto.businessType) || '',
                people: num(dto.employeeCount),
                legal: dto.legalRepresentative || '',
                creditCode: dto.unifiedCreditCode || '',
                code: CODE_COLOR_LABEL[color] || '',
                tone: TONE[color] || ''
            }
        })
        .filter(item => item.name)
}

/** 地图浮层：企业数量 / 企业类型 / 风险分布 三视图 */
export function toOverviewFloating(overview, distribution, view) {
    const ov = overview || {}
    const total = num(ov.enterpriseCount)

    if (view === 'type') {
        return pickDimension(distribution, [
            'businessType', 'industryName', 'industry', 'enterpriseType'
        ])
            .map(item => ({ name: bizTypeLabel(item.dimension) || String(item.dimension || ''), value: itemValue(item, total) }))
            .filter(item => item.name && item.name !== '未分类')
            .sort((a, b) => b.value - a.value)
            .slice(0, 3)
            .map(item => ({ label: item.name, value: format(item.value), unit: '家' }))
    }

    if (view === 'risk') {
        return [
            { label: '红码', value: format(ov.redCount), unit: '家', tone: 'red' },
            { label: '黄码', value: format(ov.yellowCount), unit: '家', tone: 'orange' },
            { label: '蓝码', value: format(ov.blueCount), unit: '家', tone: 'blue' }
        ]
    }

    return [
        { label: '企业', value: format(total), unit: '家' },
        { label: '红码', value: format(ov.redCount), unit: '家', tone: 'red' }
    ]
}

/** 图例：码色家数 */
export function toCodeLegend(overview) {
    const ov = overview || {}
    return [
        { key: 'red', label: '红码', value: `${num(ov.redCount)}家`, color: CODE_COLOR_HEX.red },
        { key: 'yellow', label: '黄码', value: `${num(ov.yellowCount)}家`, color: CODE_COLOR_HEX.yellow },
        { key: 'blue', label: '蓝码', value: `${num(ov.blueCount)}家`, color: CODE_COLOR_HEX.blue },
        { key: 'green', label: '绿码', value: `${num(ov.greenCount)}家`, color: CODE_COLOR_HEX.green }
    ]
}

/* ------------------------------------------------------------------ 企业赋码 */

/**
 * 左侧码类切换的四个分类与家数
 *
 * 原型固定四个码体系（港口安全码 / 危运码 / 交建信用码 / 维修码），顺序也固定。
 * 接口 distribution.codeType 已给出真实分组（portSafety / dangerousTransport /
 * constructionCredit / repair），按家数填充；给不到的码体系保留「—」，不编造 0 家。
 *
 * 这样切换条永远和原型一致，不会因为接口只给一组就退化成单个胶囊。
 */
export function toCodingOptions(distribution, overview, profileList) {
    const total = num((overview || {}).enterpriseCount)
    const countByCode = {}

    // 优先接口 distribution 的 codeType 维度
    pickDimension(distribution, ['codeType', 'codeSystem']).forEach(item => {
        const meta = resolveCodeType(item.dimension)
        if (!isKnownCodeType(meta)) return
        countByCode[meta.value] = (countByCode[meta.value] || 0) + itemValue(item, total)
    })

    // 接口没给可用维度时，按档案清单的 codeType 聚合
    if (!Object.keys(countByCode).length) {
        const profiles = profileList || []
        profiles.forEach(dto => {
            const meta = resolveCodeType(dto.codeType)
            if (!isKnownCodeType(meta)) return
            countByCode[meta.value] = (countByCode[meta.value] || 0) + 1
        })
    }

    return CODE_TYPE_RULES.map(rule => ({
        label: rule.label,
        value: rule.value,
        // 该码体系接口没给到家数时保留「—」，不编造 0 家
        count: countByCode[rule.value] === undefined ? '-' : `${countByCode[rule.value]}家`
    }))
}

/**
 * 赋码总览：饼图 + 码色指标 + 3 个补充指标
 *
 * 码色构成按接口 overview 的 redCount / yellowCount / blueCount / greenCount；
 * 蓝码只在有值时出现（原型里只有交建信用码有蓝码）。
 *
 * 三个补充指标（2026-12-10 后端修复说明后更新，null 显示「—」，0 正常展示）：
 *   平均滞留 = 优先 overview.averageStayDays（天）；缺时用红码企业 codeSince
 *             → 统计截止日的平均天数算（与「红码停留时长排行」同口径）
 *   整改完成率 = overview.rectificationCompletionRate（%）
 *   待复核 = overview.pendingReviewCount（家）
 */
export function toCodingOverview(overview, profileList, asOfDate) {
    const ov = overview || {}
    const red = num(ov.redCount)
    const yellow = num(ov.yellowCount)
    const blue = num(ov.blueCount)
    const green = num(ov.greenCount)
    // 分母用四个码色的企业数之和：接口的 total 是记录条数，不是企业家数
    const total = red + yellow + blue + green
    const percent = value => (total ? `${((value / total) * 100).toFixed(1)}%` : '')

    const codeItems = [
        { key: 'red', label: '红码', value: red },
        { key: 'yellow', label: '黄码', value: yellow },
        { key: 'blue', label: '蓝码', value: blue },
        { key: 'green', label: '绿码', value: green }
    ].filter(item => item.key !== 'blue' || item.value > 0)

    // 平均滞留：接口口径优先（单位天）；没有时退回红码 codeSince 推算
    let avgDwell = EMPTY
    if (ov.averageStayDays != null) {
        avgDwell = `${num(ov.averageStayDays).toFixed(1)} 天`
    } else {
        const redDwell = (profileList || [])
            .filter(dto => dto.codeColor === 'red')
            .map(dto => dwellDays(dto.codeSince, asOfDate))
            .filter(days => days > 0)
        if (redDwell.length) {
            avgDwell = `${Number((redDwell.reduce((sum, days) => sum + days, 0) / redDwell.length).toFixed(1))} 天`
        }
    }

    // 整改完成率：接口口径（单位 %），null 显「—」，0 正常展示
    const rectifyRate = ov.rectificationCompletionRate != null
        ? `${num(ov.rectificationCompletionRate).toFixed(1)}%`
        : EMPTY
    // 待复核：接口口径（单位家），null 显「—」，0 正常展示
    const pendingReview = ov.pendingReviewCount != null ? String(num(ov.pendingReviewCount)) : EMPTY

    return {
        pie: codeItems.map(item => ({
            name: item.label,
            value: item.value,
            color: CODE_COLOR_HEX[item.key]
        })),
        center: total ? `${(((red + yellow) / total) * 100).toFixed(1)}%` : '0%',
        // 指标卡固定 6 格（红/黄/绿 + 3 个补充指标），与原 data.js 版式一致；
        // 蓝码只进饼图，不单列指标卡
        stats: [
            { key: 'red', label: '红码', value: String(red), unit: '家', extra: percent(red) },
            { key: 'yellow', label: '黄码', value: String(yellow), unit: '家', extra: percent(yellow) },
            { key: 'green', label: '绿码', value: String(green), unit: '家', extra: percent(green) },
            { key: 'stay', label: '平均滞留', value: avgDwell, unit: '' },
            { key: 'rate', label: '整改完成率', value: rectifyRate, unit: '' },
            { key: 'review', label: '待复核', value: pendingReview, unit: pendingReview === EMPTY ? '' : '家' }
        ]
    }
}

/**
 * 近30日红黄码变化
 *
 * 2026-12-10 后端修复说明后支持两种格式：
 *   codeTrend[]：{ date, redCount, yellowCount }，无历史快照的日期红黄码为 null，
 *               保留断点（ECharts 连线自动跳过 null），不编 0。
 *   trend[]（旧月快照）：{ dimension, ... }，两个值都取不到的周期整条跳过。
 */
export function toCodingTrend(trend) {
    const list = Array.isArray(trend) ? trend : []
    if (!list.length) return { dates: [], red: [], yellow: [] }

    const pickNumber = (item, keys) => {
        const hit = keys.find(key => {
            const value = item[key]
            return value !== null && value !== undefined && value !== '' && !isNaN(Number(value))
        })
        return hit ? Number(item[hit]) : null
    }

    // codeTrend 项带 date 字段：保留全部日期，null 为断点
    const isDaily = list.some(item => item && item.date != null)

    const dates = []
    const red = []
    const yellow = []
    list.forEach(item => {
        const redValue = pickNumber(item, ['redCount', 'red', 'redNum'])
        const yellowValue = pickNumber(item, ['yellowCount', 'yellow', 'yellowNum'])
        // 旧月快照：两个值都取不到的周期视为该维度不是码色趋势，整条跳过
        if (!isDaily && redValue === null && yellowValue === null) return
        dates.push(String(item.date || item.dimension || ''))
        // 日趋势的 null 是断点，保留 null；月快照缺值补 0
        red.push(isDaily ? redValue : (redValue === null ? 0 : redValue))
        yellow.push(isDaily ? yellowValue : (yellowValue === null ? 0 : yellowValue))
    })

    return { dates, red, yellow }
}

/** 红码企业清单（原因取 codeReason，停留天数由 codeSince 推算；按停留天数倒序，与原型一致） */
export function toRedEnterprises(profileList, asOfDate) {
    return (profileList || [])
        .filter(dto => dto.codeColor === 'red')
        .map((dto, index) => {
            const codeType = resolveCodeType(dto.codeType)
            return {
                key: String(dto.enterpriseId || dto.id || index),
                enterpriseId: dto.enterpriseId || '',
                name: dto.enterpriseName || dto.name || '',
                reason: dto.codeReason || EMPTY,
                days: dwellDays(dto.codeSince, asOfDate),
                code: '红码',
                // 赋码页按当前码类筛选清单用
                codeType: codeType ? codeType.value : ''
            }
        })
        .filter(item => item.name)
        .sort((a, b) => b.days - a.days)
}

/** 红码停留时长排行（按停留天数倒序取前 6） */
export function toStayRows(profileList, limit = 6, asOfDate) {
    return toRedEnterprises(profileList, asOfDate)
        .slice(0, limit)
        .map((item, index) => ({
            key: String(index + 1),
            name: item.name.replace(/^宁波(市)?/, ''),
            days: item.days,
            codeType: item.codeType,
            // 点击排行行 → 打开该企业画像（原型 data-act="ent"）
            enterpriseId: item.enterpriseId
        }))
}

/**
 * 红黄码区县分布
 *
 * 后端契约 B1：codes/overview 区县维度键为 regionCode（dimension 是区县代码），
 * 中文名用地区树映射（regionMap）。
 * 取值顺序（逐级兜底，绝不拿区县企业总数冒充红黄码数）：
 *   1. 分组项自带 redCount + yellowCount
 *   2. 分组项 shares 里带 red / yellow 占比 → 占比 × 区县企业数
 *   3. 档案清单里按区县数红码 + 黄码（清单已全量翻页，不再受截断影响）
 * 三级都取不到时为 0，条形不画长度。
 *
 * @param {Object} distribution codes/overview 的 distribution
 * @param {Object} overview     codes/overview 的 overview
 * @param {Array}  profileList  档案清单（用于兜底统计）
 * @param {Object} regionMap    区县代码 → 中文名（DEMO-BL / 330206 → 北仑区）
 */
export function toRedYellowDistricts(distribution, overview, profileList, regionMap = {}) {
    const total = num((overview || {}).enterpriseCount)
    const groups = pickDimension(distribution, ['regionCode', 'regionName', 'region', 'district', 'area', 'county'])

    // 档案口径：区县短名 → 红码 + 黄码家数
    const archiveCount = {}
    ;(profileList || []).forEach(dto => {
        if (dto.codeColor !== 'red' && dto.codeColor !== 'yellow') return
        const key = normalizeDistrict(dto.regionName)
        if (!key) return
        archiveCount[key] = (archiveCount[key] || 0) + 1
    })

    const rows = groups
        .map(item => {
            const dim = String(item.dimension || '')
            const name = normalizeDistrict(regionMap[dim] || dim)
            const shares = item.shares || {}
            const direct = num(item.redCount) + num(item.yellowCount)
            const byShare = total
                ? Math.round(((num(shares.red) + num(shares.yellow)) / 100) * total)
                : 0
            const fallback = archiveCount[name] || 0
            return { key: name, label: fullDistrict(name), value: direct || byShare || fallback }
        })
        .filter(item => item.key)
        // 同名区县合并（分组里 code 与名称并存时会重复），避免列表 key 重复
        .reduce((acc, item) => {
            const hit = acc.find(row => row.key === item.key)
            if (hit) {
                hit.value += item.value
            } else {
                acc.push(item)
            }
            return acc
        }, [])

    return rows.sort((a, b) => b.value - a.value)
}

/**
 * 各码类的赋码总览（红/黄/绿码数与占比）
 *
 * 后端契约 B13：codes/overview 的 distribution.codeType 分组自带颜色计数，
 * 分组项含 redCount/yellowCount/blueCount/greenCount 时直接用接口口径（全量统计）；
 * 否则退回档案清单聚合（清单已全量翻页）。
 *
 * @param {Object} distribution codes/overview 的 distribution
 * @param {Array}  profileList  档案清单（兜底聚合）
 * @param {string} asOfDate     统计截止日（算平均滞留用）
 */
export function toCodingOverviewByCode(distribution, profileList, asOfDate) {
    const result = {}

    // 某码类的红码企业（平均滞留按码类分开算，与顶部选中码类一致）
    const redsOf = codeValue => (profileList || []).filter(dto => {
        const meta = resolveCodeType(dto.codeType)
        return !!meta && meta.value === codeValue && dto.codeColor === 'red'
    })

    // 接口口径：codeType 分组项的红黄蓝绿计数
    ;(pickDimension(distribution, ['codeType', 'codeSystem']) || []).forEach(item => {
        const meta = resolveCodeType(item.dimension)
        if (!meta) return
        const direct = {
            red: num(item.redCount),
            yellow: num(item.yellowCount),
            blue: num(item.blueCount),
            green: num(item.greenCount)
        }
        const hasDirect = Object.keys(direct).some(key => item[`${key}Count`] != null)
        if (hasDirect) {
            // toCodingOverview 读的是 redCount/yellowCount/blueCount/greenCount，这里做一次字段映射
            result[meta.value] = toCodingOverview({
                redCount: direct.red,
                yellowCount: direct.yellow,
                blueCount: direct.blue,
                greenCount: direct.green
            }, redsOf(meta.value), asOfDate)
        }
    })

    // 兜底：按档案清单的 codeType + codeColor 聚合
    const agg = {}
    ;(profileList || []).forEach(dto => {
        const meta = resolveCodeType(dto.codeType)
        if (!meta || result[meta.value]) return
        const acc = agg[meta.value] || { red: 0, yellow: 0, blue: 0, green: 0 }
        if (dto.codeColor && acc[dto.codeColor] !== undefined) acc[dto.codeColor] += 1
        agg[meta.value] = acc
    })
    Object.keys(agg).forEach(key => {
        if (result[key]) return
        // toCodingOverview 读的是 redCount/yellowCount/blueCount/greenCount，这里做一次字段映射
        result[key] = toCodingOverview({
            redCount: agg[key].red,
            yellowCount: agg[key].yellow,
            blueCount: agg[key].blue,
            greenCount: agg[key].green
        }, redsOf(key), asOfDate)
    })
    return result
}

/* ------------------------------------------------------------------ 地图 */

/**
 * 区县 → 企业数（地图填色、悬浮提示、图例色阶共用）
 *
 * 地图侧（geojson 的 name 去掉「区/市/县」）按短名查表，
 * 面板里的区县名是完整行政名（北仑区 / 慈溪市），这里统一归一成短名。
 * @param {Array} districtRows  [{ name, value }]
 */
/**
 * 地图区县悬浮提示用的分区县指标
 *   enterprises 企业数（regionCode 分组项 total）
 *   red/yellow  红码/黄码家数（分组项 redCount / yellowCount）
 *   warnings    预警企业数 = 红码 + 黄码
 * 「产业企业」后端明确没有对应指标（待确认清单第 39 条），这里不构造。
 */
export function toDistrictTipMap(distribution, overview, regionMap) {
    const total = num((overview || {}).enterpriseCount)
    const groups = pickDimension(distribution, ['regionName', 'region', 'district', 'area', 'county'])
    const nameOf = code => {
        const mapped = regionMap && regionMap[String(code || '')]
        return normalizeDistrict(mapped || fullDistrict(code))
    }
    return groups.reduce((map, item) => {
        const key = nameOf(item.dimension)
        if (!key) return map
        const red = num(item.redCount)
        const yellow = num(item.yellowCount)
        map[key] = {
            enterprises: itemValue(item, total),
            red,
            yellow,
            warnings: red + yellow
        }
        return map
    }, {})
}

export function toDistrictValueMap(districtRows) {
    return (districtRows || []).reduce((map, item) => {
        const key = normalizeDistrict((item && (item.key || item.name)) || '')
        if (key) map[key] = num(item.value)
        return map
    }, {})
}

/**
 * 企业点位（档案清单里带经纬度才打点）
 *
 * 地图点位悬浮卡片 / 点击画像都用这里的字段：
 *   统揽页 → 类型 / 区县 / 赋码 / 人员
 *   赋码页 → 赋码 / 停留 / 区县
 * 坐标接口没有时该企业不打点（不按区县中心编造位置）。
 *
 * @returns {Array} [{ key, lng, lat, name, district, districtKey, typeLabel,
 *                     staff, code, codeColor, tone, codeType, dwell, enterpriseId }]
 */
export function toEnterprisePoints(profileList, asOfDate) {
    return (profileList || [])
        .map((dto, index) => {
            const lng = Number(dto.longitude)
            const lat = Number(dto.latitude)
            if (!lng || !lat) return null
            const color = dto.codeColor || ''
            const codeType = resolveCodeType(dto.codeType)
            return {
                key: String(dto.enterpriseId || dto.id || index),
                lng,
                lat,
                enterpriseId: dto.enterpriseId || '',
                name: dto.enterpriseName || dto.name || '',
                district: fullDistrict(dto.regionName),
                // 与地图区县短名对齐，用于选中区县后过滤点位
                districtKey: normalizeDistrict(dto.regionName),
                businessType: dto.businessType || '',
                typeLabel: resolveBizType(dto.businessType).label,
                staff: num(dto.employeeCount),
                code: CODE_COLOR_LABEL[color] || EMPTY,
                codeColor: color,
                tone: TONE[color] || '',
                codeType: codeType ? codeType.value : '',
                // 当前码色已持续天数（由 codeSince 推算，接口无直接字段）
                dwell: dwellDays(dto.codeSince, asOfDate)
            }
        })
        .filter(Boolean)
}

export { EMPTY }
