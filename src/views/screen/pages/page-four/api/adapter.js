/**
 * 企业智服接口 · 字段适配层
 *
 * 职责：把接口 DTO 翻译成页面既有的数据结构（与各组件 data.js 的演示数据同构），
 * 组件只认页面结构，接口字段变化只改这一层。
 *
 * ⚠️ 盲接说明（没有后端，以下为按文档推断、联调时需要复核的点）：
 *   1. 企业名称取 enterpriseName，为空时退回 name（文档里 name 是「名称」，
 *      enterpriseName 是「同一发布批次的企业名称」，哪个是企业名需后端确认）。
 *   2. 证照名称/证照编号在 warnings 接口里没有，只有 qualifications 接口才有
 *      certificateType / certificateNo，这里先留空，详情页按「待补录」降级。
 *   3. 处罚明细列表（penaltyRecords）warnings 只给 penaltyCount，没有明细，
 *      先按空数组处理。
 *   4. distribution 的键是动态维度名（文档：键为分组维度名称），这里按候选键
 *      依次匹配；匹配不到时按「分组项最多的那个维度」兜底。
 *   5. 分组项里没有明确的计数字段时，用 share(%) × total 反推。
 */

import { getRegions } from '@/api/projectOnline'
import { riskTypeMap } from '../components/RiskWarningPanel/data'
import {
    ACTION_LABEL,
    CODE_COLOR_HEX,
    CODE_COLOR_LABEL,
    KEY_TO_WARNING_TYPE,
    LEVEL_LABEL,
    STATUS_LABEL,
    WARNING_TYPE_TO_KEY,
    bizTypeFull,
    bizTypeLabel,
    codeTypeLabel,
    fullDistrict,
    normalizeDistrict,
    resolveBizType
} from './enums'

/* ------------------------------------------------------------------ 基础工具 */

const pad = n => (n < 10 ? `0${n}` : `${n}`)

/**
 * 解析时间：仅用于时间戳字段（triggeredAt/handledAt/assignedAt/deadline/closedAt，
 * 后端契约 2026-12-09：ISO 8601 UTC 字符串），转本地展示。
 * 纯日期字段（validTo/validFrom/codeSince/recordDate/meta.asOfDate，YYYY-MM-DD）
 * 不做时区转换，一律走 formatDate。
 */
function parseTime(value) {
    if (!value) return null
    const text = String(value)
    const date = new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(text) ? text : `${text}Z`)
    return isNaN(date.getTime()) ? null : date
}

/** MM-DD HH:mm */
export function formatTime(value) {
    const date = parseTime(value)
    if (!date) return ''
    return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** YYYY-MM-DD */
export function formatDate(value) {
    if (!value) return ''
    const text = String(value)
    if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10)
    const date = parseTime(text)
    if (!date) return text
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** 距今天数：正数=还剩几天，负数=已过期几天 */
export function daysFromToday(value) {
    const text = formatDate(value)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return 0
    const target = new Date(`${text}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return Math.round((target - today) / 86400000)
}

/** 从分组项里取数值：优先显式计数字段，其次 share × total 反推 */
export function itemValue(item, total) {
    if (!item || typeof item !== 'object') return 0
    const keys = ['count', 'total', 'value', 'recordCount', 'num', 'amount']
    const hit = keys.find(key => {
        const value = item[key]
        return value !== null && value !== undefined && value !== '' && !isNaN(Number(value))
    })
    if (hit) return Number(item[hit])
    const share = Number(item.share)
    if (!isNaN(share) && total) return Math.round((share / 100) * total)
    return 0
}

/** 按候选键取 distribution 里的某个分组维度 */
export function pickDimension(distribution, candidates) {
    if (!distribution || typeof distribution !== 'object') return []
    const keys = Object.keys(distribution)
    if (!keys.length) return []
    const lower = keys.map(key => key.toLowerCase())
    const names = candidates.map(name => String(name).toLowerCase())

    // 先精确匹配维度名，再按包含关系兜底（接口的维度键名文档未写死）
    const exact = names.map(name => lower.indexOf(name)).find(index => index > -1)
    if (exact !== undefined) return distribution[keys[exact]] || []

    const fuzzy = names
        .map(name => lower.findIndex(key => key.indexOf(name) > -1))
        .find(index => index > -1)
    if (fuzzy !== undefined) return distribution[keys[fuzzy]] || []
    return []
}

/** 企业维度的分组条数（「清单企业」家数口径，按产品要求取分组条数） */
export function countEnterpriseGroups(distribution) {
    const groups = pickDimension(distribution, [
        'enterpriseId', 'enterprise', 'enterpriseName', 'enterpriseCode', 'company'
    ])
    return groups.length
}

/**
 * 拉区县代码 → 名称映射（/v1/shared/regions/tree，不可用时返回空映射退回原值展示）。
 * profiles / codes / warnings 的 distribution 区县维度键均为 regionCode（后端契约 B1），
 * 需要用地区树把代码翻译成中文名。
 */
export async function fetchRegionMap() {
    const res = await getRegions().catch(() => null)
    const root = (res && (res.data || res)) || null
    const map = {}
    const append = node => {
        if (!node) return
        if (node.code && node.name) map[String(node.code)] = String(node.name)
        if (Array.isArray(node.children)) node.children.forEach(append)
    }
    if (Array.isArray(root)) root.forEach(append)
    else append(root)
    return map
}

/* ------------------------------------------------------------------ 预警 */

/** warnings 列表项 → 页面预警行 */
export function toRiskRow(dto) {
    if (!dto) return null
    const type = WARNING_TYPE_TO_KEY[dto.warningType] || 'qual'
    const typeMeta = riskTypeMap[type] || riskTypeMap.qual
    const biz = resolveBizType(dto.businessType)
    const name = dto.enterpriseName || dto.name || ''
    const validTo = formatDate(dto.validTo)
    const triggered = parseTime(dto.triggeredAt)
    const closed = parseTime(dto.closedAt)
    const end = closed || new Date()

    const row = {
        id: String(dto.id || dto.recordCode || ''),
        code: dto.recordCode || String(dto.id || ''),
        name,
        shortName: name.replace(/^宁波(市)?/, '').slice(0, 2),
        type,
        level: dto.level || 'medium',
        status: STATUS_LABEL[dto.status] || '待核查',
        statusCode: dto.status || 'pending',
        title: dto.description || dto.ruleDescription || `${typeMeta.label}预警`,
        time: formatTime(dto.triggeredAt),
        date: formatDate(dto.triggeredAt),
        district: String(dto.regionName || '').replace(/^宁波市/, ''),
        districtKey: normalizeDistrict(dto.regionName),
        unit: dto.responsibleUnit || '',
        deadline: dto.deadline ? formatDate(dto.deadline) : '',
        biz: biz.key,
        bizName: biz.label,
        bizFull: biz.full,
        enterpriseId: dto.enterpriseId || '',
        // 后端契约 2026-12-09（A11/A19）：warnings 补齐 unifiedCreditCode / certificateNo /
        // qualificationId / responsiblePerson / 阈值字段；缺失仍留空
        creditCode: dto.unifiedCreditCode || '',
        responsiblePerson: dto.responsiblePerson || '',
        issueCode: dto.issueCode || '',
        issueCount: dto.issueCount != null ? Number(dto.issueCount) : null,
        ruleCode: dto.ruleCode || '',
        ruleDescription: dto.ruleDescription || '',
        // 处置闭环记录：warnings 接口只有单条，处置时间线由 disposals 接口补
        records: [],
        profile: null
    }

    if (type === 'qual') {
        row.cert = dto.certificateType || '经营资质证照'
        row.certNo = dto.certificateNo || ''
        row.org = dto.issuingAuthority || dto.responsibleUnit || ''
        row.validTo = validTo
        row.days = validTo ? daysFromToday(validTo) : 0
    } else if (type === 'red') {
        row.codeColor = dto.codeColor || 'red'
        row.codeName = CODE_COLOR_LABEL[row.codeColor] || '红码'
        row.codeRule = dto.ruleDescription || ''
        row.dwell = triggered ? Math.max(0, Math.round((end - triggered) / 86400000)) : 0
    } else {
        row.monthCount = Number(dto.penaltyCount) || 0
        // 处罚阈值：后端补了阈值字段（字段名待接口文档核对），缺省退回 3
        row.threshold = Number(dto.threshold) || Number(dto.penaltyThreshold) || 3
        row.penaltyRecords = []
    }

    return row
}

export function toRiskRows(list) {
    return (list || []).map(toRiskRow).filter(Boolean)
}

/**
 * 行政处罚明细（/v1/enterprise/penalties）→ 预警详情「处罚明细」列表
 *
 * 接口字段：penaltyNo 文号 / penalizedAt 处罚时间 / authority 处罚机关 /
 * reason 违法事由 / amount 罚款金额（单位：元，meta.units 已声明）。
 * 面板模板金额单位固定为「万元」，这里换算并保留两位小数。
 */
export function toPenaltyRecords(list) {
    return (list || []).map(dto => {
        const yuan = Number(dto.amount)
        return {
            id: String(dto.id || dto.penaltyNo || ''),
            date: formatDate(dto.penalizedAt),
            desc: dto.reason || '',
            amount: isNaN(yuan) ? '' : Number((yuan / 10000).toFixed(2)),
            org: dto.authority || '',
            docNo: dto.penaltyNo || ''
        }
    })
}

/** 预警行 → 处置清单行（靶向处置表格） */
export function toDisposalRow(row) {
    const typeMeta = riskTypeMap[row.type] || riskTypeMap.qual
    return {
        id: row.id,
        code: row.code || row.id,
        name: row.name,
        // 表格「预警类型」列读的是中文 type（原只给了 typeKey/typeLabel，列一直空）
        type: typeMeta.label,
        typeKey: row.type,
        typeLabel: typeMeta.label,
        typeColor: typeMeta.color,
        // 「问题事项」：优先接口 issueCount（A17，通常为 1），无该字段时按原派生口径
        issues: row.issueCount != null ? row.issueCount : (row.type === 'punish' ? row.monthCount : 1),
        problem: row.title,
        district: row.district,
        districtKey: row.districtKey,
        unit: row.unit,
        status: row.status,
        statusCode: row.statusCode,
        // 画像抽屉用
        title: row.title,
        time: row.time,
        level: row.level,
        creditCode: row.creditCode,
        enterpriseId: row.enterpriseId,
        bizName: row.bizName,
        bizFull: row.bizFull,
        records: row.records,
        profile: row.profile,
        cert: row.cert,
        validTo: row.validTo,
        dwell: row.dwell,
        monthCount: row.monthCount
    }
}

/* ------------------------------------------------------------------ 预警详情补充 */

/**
 * 企业档案 DTO → 预警详情面板的 profile 结构
 * 面板需要 { codeColor(中文), status, risk, legal, capital(万), staff, year, addr }。
 * year 取后端已补的 establishedDate，缺失留空由组件显示「—」。
 */
export function toRiskProfile(dto) {
    if (!dto) return null
    const capital = Number(dto.registeredCapital)
    return {
        creditCode: dto.unifiedCreditCode || '',
        codeColor: CODE_COLOR_LABEL[dto.codeColor] || '',
        // 赋码类型：profiles.codeType 已给真实码体系（portSafety / dangerousTransport…），
        // 转成中文码名，未命中留空由组件显示「—」
        codeType: codeTypeLabel(dto.codeType),
        status: dto.operatingStatus || '',
        risk: Number(dto.riskScore) || 0,
        legal: dto.legalRepresentative || '-',
        capital: capital > 0 ? Number((capital / 10000).toFixed(1)) : '',
        staff: dto.employeeCount !== null && dto.employeeCount !== undefined ? dto.employeeCount : '',
        year: yearText(dto.establishedDate),
        addr: dto.address || '',
        // 注册地址（原型 2026-12-11 企业基础档案新增字段）
        registeredAddr: dto.registeredAddress || ''
    }
}

/* ------------------------------------------------------------------ 统计 */

/**
 * distribution 的处置状态维度里，命中给定状态码的分组条数之和。
 * 后端 disposals/overview 的 overview 只给 total，状态条数在 distribution.status
 * （dimension: pending/dispatched/processing/closed），不是 overview.xxxCount。
 */
function statusCount(distribution, codes) {
    const groups = pickDimension(distribution, ['status', 'disposalStatus', 'state'])
    if (!groups.length) return 0
    return groups.reduce((sum, item) => {
        const dim = String(item.dimension || '').toLowerCase()
        return codes.indexOf(dim) > -1 ? sum + itemValue(item) : sum
    }, 0)
}

/**
 * 处置/预警统计卡
 * 清单企业：distribution 企业维度分组条数（产品确认口径）
 * 问题事项：overview.issueCount（后端 A17：按企业+来源系统按事项编号去重后的总数，
 *           不能用单条预警的 issueCount 相加；无该字段时退回 total）
 * 待核查 / 已派单 / 处理中 / 已办结：overview.pendingCount 等；接口未给该字段时
 *   回退 distribution.status 维度统计（避免整卡恒 0）
 */
export function toDisposalStats(overview, distribution) {
    const ov = overview || {}
    const num = key => Number(ov[key]) || 0
    // 字段存在就按字段（含 0），不存在才回退分组统计，避免把真实的 0 覆盖成其它值
    const pick = (key, codes) => {
        const value = ov[key]
        if (value === undefined || value === null || value === '') return statusCount(distribution, codes)
        return Number(value) || 0
    }
    return [
        { key: 'enterprise', label: '清单企业', value: countEnterpriseGroups(distribution), unit: '家' },
        { key: 'issue', label: '问题事项', value: ov.issueCount != null ? num('issueCount') : num('total'), unit: '项' },
        { key: 'pending', label: '待核查', value: pick('pendingCount', ['pending']), unit: '条' },
        { key: 'dispatched', label: '已派单', value: pick('dispatchedCount', ['dispatched']), unit: '条' },
        { key: 'done', label: '已办结', value: pick('closedCount', ['closed', 'done']), unit: '条' }
    ]
}

/** 区县维度：{ code, name, warnings, enterprises, industry, closed, total }
 * 后端契约（2026-12-09）：regionCode 组的 dimension 是区县代码，
 * 中文名用 /v1/shared/regions/tree 的 code/name 映射；分组项自带 total/closedCount，
 * 办结率按 closedCount/total 计算（shares.closedCount 是占比，不是办结率）。
 * industryEnterpriseCount 是同批次产业主体库的企业去重数（A39，地图悬浮「产业企业」）。
 */
export function toDistrictRows(distribution, overview, regionMap = {}) {
    const total = Number((overview || {}).total) || 0
    const regions = pickDimension(distribution, [
        'regionCode', 'regionName', 'region', 'district', 'area', 'county'
    ])
    return regions
        .map(item => {
            const dim = String(item.dimension || '')
            const fullName = regionMap[dim] || dim
            return {
                code: dim,
                name: normalizeDistrict(fullName),
                warnings: itemValue(item, total),
                enterprises: Number(item.enterpriseCount) || 0,
                industry: item.industryEnterpriseCount != null ? Number(item.industryEnterpriseCount) : null,
                closed: Number(item.closedCount) || 0,
                total: Number(item.total) || 0
            }
        })
        .filter(item => item.name)
        // 后端分组可能把同一区县拆成多条（code 与名称并存等），按名称合并累加，避免列表 key 重复
        .reduce((acc, item) => {
            const hit = acc.find(row => row.name === item.name)
            if (hit) {
                hit.warnings += item.warnings
                hit.enterprises += item.enterprises
                hit.closed += item.closed
                hit.total += item.total
                if (item.industry != null) hit.industry = item.industry
            } else {
                acc.push(item)
            }
            return acc
        }, [])
        .sort((a, b) => b.warnings - a.warnings)
}

/** 预警种类构成：[{ name, value }] */
export function toTypeShares(distribution, overview) {
    const total = Number((overview || {}).total) || 0
    const groups = pickDimension(distribution, ['warningType', 'type', 'warningCategory'])
    return groups.map(item => {
        const key = WARNING_TYPE_TO_KEY[item.dimension] || item.dimension
        const meta = riskTypeMap[key]
        const value = itemValue(item, total)
        return {
            key,
            name: meta ? meta.label : String(item.dimension || ''),
            value,
            color: meta ? meta.color : '#2b7cf3',
            percent: total ? `${((value / total) * 100).toFixed(1)}%` : '0%'
        }
    })
}

/**
 * 企业预警排名：enterpriseRankings 为主。
 * 名称取 distribution 企业维度的 enterpriseName（后端已补）；
 * 三类条数按后端方案：分别以 warningType=qualification/redCode/penaltyFrequency
 * 筛选总览后按企业合并（typeCounts），清单聚合（enterpriseIndex）仅作兜底。
 *
 * @param {Array}  enterpriseRankings overview.enterpriseRankings
 * @param {Object} distribution       overview.distribution
 * @param {Object} enterpriseIndex    清单按企业聚合出的 { name, district, qual, red, punish, count }
 * @param {Object} typeCounts         { qual: {企业id: n}, red: {...}, punish: {...} }
 */
export function toEnterpriseRankRows(enterpriseRankings, distribution, enterpriseIndex = {}, typeCounts = {}) {
    const groups = pickDimension(distribution, ['enterpriseId', 'enterprise', 'enterpriseName'])
    const groupMap = groups.reduce((map, item) => {
        map[String(item.dimension)] = item
        return map
    }, {})

    return (enterpriseRankings || []).map(item => {
        const id = String(item.dimension || '')
        const detail = groupMap[id] || {}
        const local = enterpriseIndex[id] || {}
        return {
            enterpriseId: id,
            name: detail.enterpriseName || detail.name || local.name || id,
            district: normalizeDistrict(detail.regionName || local.district || ''),
            qual: Number(typeCounts.qual && typeCounts.qual[id]) || local.qual || 0,
            red: Number(typeCounts.red && typeCounts.red[id]) || local.red || 0,
            punish: Number(typeCounts.punish && typeCounts.punish[id]) || local.punish || 0,
            count: Number(item.total) || local.count || 0
        }
    })
}

/* ------------------------------------------------------------------ 企业画像 */

const EMPTY = '-'

/** 注册资本：接口单位 CNY，画像按「万」展示 */
function capitalText(value) {
    const num = Number(value)
    if (!value || isNaN(num) || num <= 0) return EMPTY
    const wan = num / 10000
    return `${wan >= 100 ? Math.round(wan) : Number(wan.toFixed(1))} 万`
}

/** 成立年份：establishedDate（2018-03-15）→ 2018；缺失显示「—」 */
function yearText(value) {
    const hit = /^(\d{4})-\d{2}-\d{2}/.exec(formatDate(value))
    return hit ? hit[1] : EMPTY
}

/** 码色停留天数：当前码色起始日至今 */
function dwellDays(codeSince) {
    const text = formatDate(codeSince)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return 0
    return Math.max(0, -daysFromToday(text))
}

/** 监管建议：按码色给口径，与原型一致 */
function adviceOf(codeColor) {
    if (codeColor === '红码') {
        return '该企业当前为红码，建议纳入重点监管名单，检查频次提升至每月 1 次，许可办理中加强材料核查。'
    }
    if (codeColor === '黄码') {
        return '该企业当前为黄码，建议按每季 1 次开展检查，督促完成整改事项。'
    }
    return '该企业当前为绿码，按常规频次开展双随机检查，重点关注资质有效期。'
}

/**
 * 企业画像详情（处置清单「查看画像」）
 *
 * 数据来源：profiles/{id} 档案 + codes 赋码历史 + warnings 违规事项 + disposals 监管记录。
 * 返回结构与 EnterpriseProfileDrawer/data.js 的 buildEnterpriseProfile 完全一致，
 * 抽屉组件无需区分数据来源。
 *
 * @param {Object} payload
 * @param {Object} payload.row        处置清单行（兜底展示用）
 * @param {Object} payload.profile    档案详情 DTO
 * @param {Array}  payload.codes      赋码历史列表
 * @param {Array}  payload.warnings   该企业的预警列表
 * @param {Array}  payload.disposals  该企业的处置记录列表
 */
/**
 * 关联主体清单（/v1/enterprise/relations）→ 画像抽屉「关联主体」标签
 *
 * 接口是逐条关系记录（relationType + relatedEnterpriseName），
 * 抽屉按原型显示聚合条数，这里按关系类型归并计数；
 * 母子公司两个方向（parent / subsidiary）合并为一组，按关联企业去重。
 */
export function toRelatedSummary(list) {
    const rows = list || []
    if (!rows.length) return []

    let legal = 0
    let addr = 0
    const groups = {}

    rows.forEach(dto => {
        const type = dto.relationType || ''
        if (type === 'sameLegalRepresentative') legal += 1
        else if (type === 'sameAddress') addr += 1
        else if (type === 'parent' || type === 'subsidiary') {
            const key = String(dto.relatedEnterpriseId || dto.id || '')
            if (key && !groups[key]) groups[key] = true
        }
    })

    const groupCount = Object.keys(groups).length
    const out = []
    if (legal) out.push({ key: 'legal', text: `同法定代表人 ${legal} 家` })
    if (addr) out.push({ key: 'addr', text: `同注册地址 ${addr} 家` })
    if (groupCount) out.push({ key: 'group', text: `母子公司 ${groupCount} 组` })
    return out
}

export function toProfileDetail({ row, profile, codes, warnings, disposals, relations } = {}) {
    const base = row || {}
    const info = profile || {}
    const codeKey = info.codeColor || ''
    const codeColor = CODE_COLOR_LABEL[codeKey] || (codeKey ? String(codeKey) : '')
    const risk = Number(info.riskScore) || 0
    const hasProfile = !!profile

    // 违规事项：该企业的全部预警（接口 warnings 按 enterpriseId 查得）
    const violations = (warnings || []).map((item, index) => {
        const typeMeta = riskTypeMap[WARNING_TYPE_TO_KEY[item.warningType]]
        return {
            key: String(item.id || index),
            title: item.description || item.ruleDescription || `${typeMeta ? typeMeta.label : ''}预警`,
            status: STATUS_LABEL[item.status] || '待核查',
            time: formatDate(item.triggeredAt)
        }
    })

    // 监管记录：处置动作时间线，按处理时间倒序
    const timeline = (disposals || [])
        .slice()
        .sort((a, b) => {
            const ta = parseTime(a.handledAt)
            const tb = parseTime(b.handledAt)
            return (tb ? tb.getTime() : 0) - (ta ? ta.getTime() : 0)
        })
        .map((item, index) => {
            const actionLabel = ACTION_LABEL[item.action] || '处置'
            const desc = item.description || ''
            // 处理意见里已含动作词（如「已办结」「派单至…」）时不再重复拼接
            const text = !desc
                ? actionLabel
                : (desc.indexOf(actionLabel) > -1 ? desc : `${actionLabel} · ${desc}`)
            return {
                key: String(item.id || index),
                date: formatDate(item.handledAt),
                text
            }
        })
        .filter(item => item.date)

    // 历史赋码：assignedAt 倒序
    const codeHistory = (codes || [])
        .slice()
        .sort((a, b) => {
            const ta = parseTime(a.assignedAt)
            const tb = parseTime(b.assignedAt)
            return (tb ? tb.getTime() : 0) - (ta ? ta.getTime() : 0)
        })
        .map((item, index) => {
            const label = CODE_COLOR_LABEL[item.codeColor] || '-'
            return {
                key: String(item.id || index),
                date: formatDate(item.assignedAt).slice(0, 7),
                label,
                color: CODE_COLOR_HEX[item.codeColor] || '#2b7cf3'
            }
        })
        .filter(item => item.date)

    // 处罚次数：后端已补 profiles.penaltyCount12m（按企业滚动 12 个月统计），优先直读；
    // 处罚类预警的 KPI 是「本月处罚」，仍用本条 monthCount。字段缺失才退回旧的近似算法
    // （penaltyFrequency 预警的 penaltyCount 取最大值）。
    const penaltyList = (warnings || []).filter(item => item.warningType === 'penaltyFrequency')
    const penalty12m = info.penaltyCount12m
    const penalties = base.typeKey === 'punish'
        ? (Number(base.monthCount) || 0)
        : (penalty12m !== null && penalty12m !== undefined && penalty12m !== ''
            ? Number(penalty12m) || 0
            : penaltyList.reduce((max, item) => Math.max(max, Number(item.penaltyCount) || 0), 0))
    const dwell = codeKey === 'red' ? dwellDays(info.codeSince) : 0
    const bizFull = bizTypeFull(info.businessType) || base.bizFull || base.bizName || EMPTY

    return {
        id: base.id || info.id || '',
        name: info.enterpriseName || info.name || base.name || '',
        creditCode: info.unifiedCreditCode || base.creditCode || EMPTY,
        legal: info.legalRepresentative || EMPTY,
        district: normalizeDistrict(info.regionName) || base.district || '',
        bizName: base.bizName || bizFull,
        bizFull,
        staff: info.employeeCount !== null && info.employeeCount !== undefined ? info.employeeCount : EMPTY,
        staffText: info.employeeCount !== null && info.employeeCount !== undefined
            ? `${info.employeeCount} 人`
            : EMPTY,
        hasProfile,
        codeColor: codeColor || EMPTY,
        codeColorValue: CODE_COLOR_HEX[codeKey] || '#8697ad',
        businessStatus: info.operatingStatus || EMPTY,
        risk,
        unit: base.unit || '',
        typeLabel: base.typeLabel || '',
        typeColor: base.typeColor || '',
        kpis: [
            {
                key: 'penalty',
                label: base.typeKey === 'punish' ? '本月处罚' : '近12月处罚',
                value: penalties ? `${penalties} 次` : '0 次',
                color: codeKey === 'red' ? '#ef5265' : (penalties ? '#f5a623' : '#243c60')
            },
            {
                key: 'dwell',
                label: '红码停留',
                value: dwell ? `${dwell} 天` : '0 天',
                color: dwell ? '#f5a623' : '#8697ad'
            },
            { key: 'capital', label: '注册资本', value: capitalText(info.registeredCapital), color: '#243c60' },
            { key: 'year', label: '成立年份', value: yearText(info.establishedDate), color: '#243c60' }
        ],
        basics: [
            { label: '经营许可证号', value: info.licenseNo || EMPTY },
            { label: '联系电话', value: info.telephone || EMPTY },
            { label: '注册地址', value: info.address || EMPTY },
            { label: '信用等级', value: info.creditGrade || EMPTY },
            { label: '主营范围', value: bizFull },
            { label: '监管单位', value: base.unit || EMPTY }
        ],
        violations,
        timeline,
        // 关联主体接口未提供，按空态展示
        // 关联主体：relations 接口按关系类型归并成「同法定代表人 N 家」等标签
        related: toRelatedSummary(relations),
        codeHistory,
        // 监管建议：后端已补 profiles.advice，优先直读；缺失才退回按码色的静态口径
        advice: info.advice || adviceOf(codeColor),
        source: 'api'
    }
}

/* ------------------------------------------------------------------ 反馈情况分析 */

/**
 * 反馈情况分析：按承办单位聚合处置记录
 *
 * 口径：
 *   反馈数 = 该单位的处置记录条数
 *   完成率 = 该单位「已办结」条数 / 反馈数
 *   时效   = 该单位参与预警的平均处置时长（close.handledAt − dispatch.handledAt）
 *
 * @param {Array}  disposalList 处置记录全量
 * @param {Object} overview     disposals/overview 的 overview
 */
export function toFeedbackModel(disposalList, overview) {
    const list = disposalList || []
    if (!list.length) return null

    // 同一预警的派单时间与办结时间 → 处置时长
    const dispatchAt = {}
    const closeAt = {}
    list.forEach(item => {
        const time = parseTime(item.handledAt)
        if (!time) return
        const wid = item.warningId
        if (!wid) return
        if (item.action === 'dispatch' && (!dispatchAt[wid] || time < dispatchAt[wid])) dispatchAt[wid] = time
        if (item.action === 'close' && (!closeAt[wid] || time > closeAt[wid])) closeAt[wid] = time
    })
    const duration = {}
    Object.keys(closeAt).forEach(wid => {
        if (dispatchAt[wid]) duration[wid] = Math.max(0, (closeAt[wid] - dispatchAt[wid]) / 86400000)
    })

    const units = {}
    list.forEach(item => {
        const name = item.responsibleUnit || '未指派单位'
        const acc = units[name] || { unit: name, count: 0, closed: 0, warningIds: new Set() }
        acc.count += 1
        if (item.action === 'close' || item.status === 'closed') acc.closed += 1
        if (item.warningId && duration[item.warningId] !== undefined) acc.warningIds.add(item.warningId)
        units[name] = acc
    })

    const rows = Object.keys(units)
        .map(key => {
            const acc = units[key]
            const ids = Array.from(acc.warningIds)
            const days = ids.length
                ? Number((ids.reduce((sum, id) => sum + duration[id], 0) / ids.length).toFixed(1))
                : null
            return {
                unit: acc.unit,
                count: acc.count,
                rate: acc.count ? `${((acc.closed / acc.count) * 100).toFixed(1)}%` : '0%',
                days: days === null ? '-' : days,
                _days: days
            }
        })
        .sort((a, b) => b.count - a.count)

    const total = Number((overview || {}).total) || list.length
    const closedTotal = list.filter(item => item.action === 'close' || item.status === 'closed').length
    const allIds = Object.keys(duration)
    const avgDays = allIds.length
        ? Number((allIds.reduce((sum, id) => sum + duration[id], 0) / allIds.length).toFixed(1))
        : null

    return {
        stats: [
            { key: 'count', label: '反馈数', value: `${total}条` },
            { key: 'rate', label: '完成率', value: list.length ? `${((closedTotal / list.length) * 100).toFixed(1)}%` : '0%' },
            { key: 'days', label: '反馈时效', value: avgDays === null ? '-' : `${avgDays}天` }
        ],
        rows
    }
}

/**
 * 区县排名（监测预警分析）
 *
 * 后端方案（2026-12-09）：预警数与办结率取 distribution.regionCode 分组
 * （total / closedCount，办结率 = closedCount/total，数据库全量统计）；
 * 红码预警数取 warningType=redCode 筛选的总览按 regionCode 合并（redByCode）。
 * 注意：红码预警数 ≠ 当前红码企业数。
 *
 * @param {Array}  districtRows toDistrictRows 的结果（含 code/closed/total）
 * @param {Object} redByCode    { 区县代码: 红码预警数 }
 */
export function toDistrictRankRows(districtRows, redByCode = {}) {
    return (districtRows || [])
        .map(item => {
            const rateValue = item.total
                ? Number(((item.closed / item.total) * 100).toFixed(1))
                : 0
            return {
                district: fullDistrict(item.name),
                warning: item.warnings,
                red: Number(redByCode[item.code]) || 0,
                rate: `${rateValue}%`,
                rateValue
            }
        })
        .filter(item => item.district)
}

/**
 * 按企业类型预警分布
 * 优先用 distribution 的业务分类维度，接口未返回该维度时按清单的 businessType 聚合。
 */
export function toBizTypeRows(distribution, overview, riskRows) {
    const total = Number((overview || {}).total) || 0
    const groups = pickDimension(distribution, [
        'businessType', 'enterpriseType', 'industryName', 'industry', 'business'
    ])

    if (groups.length) {
        return groups
            .map(item => {
                const count = itemValue(item, total)
                return {
                    name: bizTypeLabel(item.dimension) || '未分类',
                    count,
                    rate: total ? Number(((count / total) * 100).toFixed(1)) : 0
                }
            })
            .filter(item => item.name)
            .sort((a, b) => b.count - a.count)
    }

    const agg = {}
    ;(riskRows || []).forEach(row => {
        const name = row.bizFull || row.bizName || '未分类'
        agg[name] = (agg[name] || 0) + 1
    })
    const sum = Object.keys(agg).reduce((acc, key) => acc + agg[key], 0)
    return Object.keys(agg)
        .map(name => ({
            name,
            count: agg[name],
            rate: sum ? Number(((agg[name] / sum) * 100).toFixed(1)) : 0
        }))
        .sort((a, b) => b.count - a.count)
}

/** 页面 type key → 接口 warningType（筛选用） */
export function toWarningTypeParam(typeKey) {
    return KEY_TO_WARNING_TYPE[typeKey] || undefined
}

export { LEVEL_LABEL }

/**
 * 反馈情况分析（2026-12-10 新接口 disposals/feedback-analysis）
 *
 * 口径（接口 definition）：按预警去重，期末前最近一次派单匹配其后首次 feedback；
 * 含跨期未反馈派单；完成率 = feedbackCount / dispatchedCount × 100；
 * 时效单位小时，转天 ÷ 24（后端约定）；零分母或无有效耗时显示「—」。
 *
 * @param {Object} data { overview, units[] }
 * @returns {Object|null} 与 toFeedbackModel 同构 { stats, rows }；无数据返回 null
 */
export function toFeedbackAnalysisModel(data) {
    if (!data) return null
    const ov = data.overview || {}
    const unitList = Array.isArray(data.units) ? data.units : []
    if (ov.dispatchedCount == null && ov.feedbackCount == null && !unitList.length) return null

    const toDays = hours => {
        if (hours == null || isNaN(Number(hours))) return null
        return Number((Number(hours) / 24).toFixed(1))
    }
    const avgDays = toDays(ov.averageFeedbackHours)

    const rows = unitList.map(unit => {
        const days = toDays(unit.averageFeedbackHours)
        return {
            unit: unit.responsibleUnit || '未指派单位',
            count: Number(unit.dispatchedCount) || 0,
            rate: unit.completionRate != null ? `${Number(unit.completionRate).toFixed(1)}%` : '-',
            days: days === null ? '-' : days,
            _days: days
        }
    })

    return {
        stats: [
            {
                key: 'count',
                label: '反馈数',
                value: ov.feedbackCount != null ? `${Number(ov.feedbackCount) || 0}条` : '-'
            },
            {
                key: 'rate',
                label: '完成率',
                value: ov.completionRate != null ? `${Number(ov.completionRate).toFixed(1)}%` : '-'
            },
            { key: 'days', label: '反馈时效', value: avgDays === null ? '-' : `${avgDays}天` }
        ],
        // units 自带 rank，按服务端排名输出
        rows
    }
}
