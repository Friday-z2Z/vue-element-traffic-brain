import { toNum, formatNumber, getMissYear, getMissRegionCode } from '@/views/screen/pages/page-one/components/ProjectOnline/miss-utils'

// ============================================================
// 信用监管（CreditContent / CreditSupervise / LevelDialog）接口数据映射与构建工具
// 依据接口文档：trans-brain (1).md「内畅外联接口/工程在线」信用监管章节（GET /v1/link/credit/*）
// 命名带 -miss 标注：多人协同开发防重名
// 无数据约定：字段缺失 / 接口 NO_DATA → 构建结果置 null 或空数组（不回退演示值），
// 由组件以 missText 显示 '-'（数值位）或 <Empty /> 展示空状态（列表 / 卡片）
// ============================================================

// ============ 枚举映射（来源：trans-brain (1).md 接口文档枚举说明） ============

// 信用主体 / 对象类型 subjectType：enterprise 从业单位（企业）、practitioner 从业人员
export const SUBJECT_TYPES = {
    enterprise: 'enterprise',
    practitioner: 'practitioner'
}

// 加扣分类型 adjustmentType：bonus 加分、deduction 扣分
export const ADJUSTMENT_TYPES = {
    bonus: 'bonus',
    deduction: 'deduction'
}

// 评价体系 scheme：construction 建设、freight 货运、passenger 客运、repair 维修
export const SCHEME_LABELS = {
    construction: '建设',
    freight: '货运',
    passenger: '客运',
    repair: '维修'
}

// 企业信用等级五档 key（与组件主题类名 is-aa/is-a/… 对应）及档位编码（等级枚举 AA/A/B/C/D）
export const GRADE_KEYS = ['aa', 'a', 'b', 'c', 'd']
export const GRADE_CODES = {
    aa: 'AA',
    a: 'A',
    b: 'B',
    c: 'C',
    d: 'D'
}

// 档位中文名称（设计稿文案）：CreditContent 卡片用
export const CONTENT_LEVEL_NAMES = { aa: '最优', a: '良好', b: '一般', c: '较差', d: '差' }
// 档位中文名称（设计稿文案）：CreditSupervise 详情页用
export const SUPERVISE_LEVEL_NAMES = { aa: '信用最优', a: '信用良好', b: '信用一般', c: '信用较差', d: '信用差' }

// ============ 请求参数与响应提取 ============

// 公共筛选参数（业务年度 / 地区编码）：统一入口，便于后续统一修改数据口径
export function buildCreditCommonParams() {
    const params = { year: getMissYear() }
    const regionCode = getMissRegionCode()
    if (regionCode) params.regionCode = regionCode
    return params
}

// 提取业务数据：meta.dataState === 'NO_DATA' 或响应缺失视为无数据（返回 null，展示 '-' / 空状态，不算错误）
export function unwrapCreditData(res) {
    if (!res) return null
    if (res.meta && res.meta.dataState === 'NO_DATA') return null
    return res.data || null
}

// 提取分页列表（list + total + hasData）：仅应在请求成功后调用，无数据由组件整体处理；
// 无数据时 hasData 为 false、total 为 null（组件显示 '-'）、list 为空数组（组件展示空状态）
export function unwrapCreditPage(res) {
    const data = unwrapCreditData(res)
    return {
        list: (data && data.list) || [],
        total: data && !isMissing(data.total) ? toNum(data.total) : null,
        hasData: data !== null
    }
}

// 用接口分页上限读取完整统计，并固定首次响应的发布批次。
export async function getAllCreditPages(fetcher, params) {
    const first = await fetcher({ ...params, page: 1, pageSize: 100 })
    const page = unwrapCreditPage(first)
    if (!page.hasData || page.total == null) return first
    const pages = Math.ceil(page.total / 100)
    if (pages > 100) throw new Error('信用记录超过分页统计上限')
    const version = first.meta && first.meta.dataVersion
    const list = [...page.list]
    for (let index = 2; index <= pages; index++) {
        const res = await fetcher({ ...params, page: index, pageSize: 100, ...(version ? { dataVersion: version } : {}) })
        if (version && (!res.meta || res.meta.dataVersion !== version)) throw new Error('信用记录发布批次不一致')
        const next = unwrapCreditPage(res)
        if (!next.hasData) throw new Error('信用记录分页缺失')
        list.push(...next.list)
    }
    if (list.length !== page.total) throw new Error('信用记录分页不完整')
    return { ...first, data: { ...first.data, list }}
}

// ============ 数值 / 时间格式化 ============

// 字段缺失判定：null / undefined / 空串视为缺失（真实值含 0 不算缺失）
function isMissing(value) {
    return value === null || value === undefined || value === ''
}

// 字段格式化：缺失 → null（组件以 missText 显示 '-'）；有值（含 0）→ formatter 输出
function formatOrMissing(value, formatter) {
    return isMissing(value) ? null : formatter(value)
}

// 多值求和：全部缺失 → null（组件以 missText 显示 '-'）；部分缺失按 0 参与求和
function sumOrMissing(...values) {
    if (values.every(isMissing)) return null
    return values.reduce((sum, value) => sum + toNum(value), 0)
}

// 去除小数末尾多余的 0（输入须为 toFixed(2) 结果）：'19.40' → '19.4'、'0.20' → '0.2'、'0.00' → '0'
function trimDecimal(text) {
    return String(text).replace(/\.?0+$/, '')
}

// 加扣分总额格式化：正数带 + 号，小数位最多两位且去掉末尾 0（-19.4 / +0.2 / 0）
export function formatScoreTotal(value) {
    const num = toNum(value, 0)
    const text = trimDecimal(num.toFixed(2))
    return num > 0 ? `+${text}` : text
}

// 加扣分记录分值格式化：固定保留两位小数（-4.00 / -0.50）
export function formatScoreFixed(value) {
    return toNum(value, 0).toFixed(2)
}

// 时间格式化：'YYYY-MM-DD…' 取日期部分；纯数字时间戳按毫秒/秒自适应转 YYYY-MM-DD；其余原样返回
// （文档 determinedAt 仅标注「时间戳」，单位未明确：13 位按毫秒、10 位按秒）
export function formatCreditDate(value) {
    if (isMissing(value)) return ''
    const text = String(value)
    if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10)
    const num = Number(text)
    if (!Number.isNaN(num) && num > 0) {
        const ms = num >= 1e12 ? num : num * 1000
        const date = new Date(ms)
        if (!Number.isNaN(date.getTime())) {
            const pad = item => String(item).padStart(2, '0')
            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
        }
    }
    return text
}

// ============ 列表 / 统计构建 ============

// 加扣分记录分值合计（口径：按接口 scoreChange 原值求和，扣分为负、加分为正；聚合层缺失按 0 参与）
export function sumScoreChange(records) {
    const list = records || []
    return list.reduce((sum, record) => sum + toNum(record && record.scoreChange), 0)
}

// 单份分页记录 scoreChange 合计展示值：无数据 → null（展示 '-'）；否则求和（真实 0 正常显示）
export function sumPageScore(page) {
    if (!page.hasData) return null
    return sumScoreChange(page.list)
}

// 两类扣分记录 scoreChange 合计展示值：均无数据 → null（展示 '-'）；否则求和（真实 0 正常显示）
export function sumDeductionScore(orgPage, staffPage) {
    if (!orgPage.hasData && !staffPage.hasData) return null
    return sumScoreChange(orgPage.list) + sumScoreChange(staffPage.list)
}

// 加分审定口径：加分记录按企业标识去重计数；记录均无企业标识时退化为按记录条数计数
export function countBonusEnterprises(records) {
    const list = records || []
    if (!list.length) return 0
    const ids = new Set()
    list.forEach(record => {
        if (record && record.enterpriseId !== null && record.enterpriseId !== undefined && record.enterpriseId !== '') {
            ids.add(String(record.enterpriseId))
        }
    })
    return ids.size || list.length
}

// 按五档统计信用等级认定记录数量（records 为企业信用等级认定列表接口返回记录）
export function buildGradeCounts(records) {
    const list = records || []
    const counts = { aa: 0, a: 0, b: 0, c: 0, d: 0 }
    list.forEach(record => {
        const key = String((record && record.grade) || '').toLowerCase()
        if (counts[key] !== undefined) counts[key] += 1
    })
    return counts
}

// 五档数量合计
export function sumGradeCounts(counts) {
    return GRADE_KEYS.reduce((sum, key) => sum + toNum(counts[key]), 0)
}

// 信用等级五档展示数据（CreditContent / CreditSupervise 通用，nameMap 为档位中文名映射）
// counts 为 null 表示无数据：各档 value 置 null（组件以 missText 显示 '-'）
export function buildCreditLevels(counts, nameMap) {
    return GRADE_KEYS.map(key => ({
        key,
        code: GRADE_CODES[key],
        name: nameMap[key],
        value: counts ? toNum(counts[key]) : null,
        unit: '条',
        theme: key
    }))
}

// CreditContent 顶部三个统计卡：参评企业（总览）/ 扣分明细（口径：单位扣分+人员扣分记录数之和）
// / 扣分总额（口径：两类扣分记录 scoreChange 求和）；来源缺失 → value 置 null（组件显示 '-'）
export function buildCreditStats(overviewData, orgCount, staffCount, deductionTotal) {
    return [
        { key: 'enterprise', label: '参评企业', value: formatOrMissing(overviewData && overviewData.overview && overviewData.overview.participatingEnterprises, formatNumber), unit: '家', theme: 'primary' },
        { key: 'detail', label: '扣分明细', value: formatOrMissing(sumOrMissing(orgCount, staffCount), formatNumber), unit: '条', theme: 'primary' },
        { key: 'total', label: '扣分总额', value: formatOrMissing(deductionTotal, formatScoreTotal), unit: '分', theme: 'danger' }
    ]
}

// CreditContent 底部三列：从业单位/从业人员扣分条数（列表接口 total）+ 信用附加分（加分记录 scoreChange 求和）；
// 来源缺失 → value 置 null（组件显示 '-'）
export function buildCreditDeductions(orgCount, staffCount, bonusTotal) {
    return [
        { key: 'org', label: '从业单位扣分', value: formatOrMissing(orgCount, formatNumber), unit: '条', theme: 'danger' },
        { key: 'staff', label: '从业人员扣分', value: formatOrMissing(staffCount, formatNumber), unit: '条', theme: 'danger' },
        { key: 'bonus', label: '信用附加分', value: formatOrMissing(bonusTotal, formatScoreTotal), unit: '分', theme: 'success' }
    ]
}

// CreditSupervise 宁波信用总览统计卡：参评企业（总览）/ 加分审定（加分记录去重企业数）
// / 扣分总数（两类扣分记录 scoreChange 求和）；来源缺失 → value 置 null（组件显示 '-'）
export function buildSuperviseStats(overviewData, bonusEnterpriseCount, deductionTotal) {
    return [
        { label: '参评企业', value: formatOrMissing(overviewData && overviewData.overview && overviewData.overview.participatingEnterprises, formatNumber), unit: '家', theme: 'primary' },
        { label: '加分审定', value: formatOrMissing(bonusEnterpriseCount, formatNumber), unit: '家', theme: 'primary' },
        { label: '扣分总数', value: formatOrMissing(deductionTotal, formatScoreTotal), unit: '分', theme: 'danger' }
    ]
}

// 从业单位/从业人员扣分行数据：name/score/status 取接口真实值，缺失置 null（组件以 missText 显示 '-'）；
// name 优先取 practitionerName（后端按 practitionerId 关联补全的人员姓名），无则退回记录名称；
// score 为记录分值（固定两位小数）；status 为来源处理状态（文档未定义枚举编码，原值直显）；
// project 优先取 sectionName（标段更具体），回退 projectName（后端按标识关联档案补全），均缺失显示 '-'
export function buildAdjustmentRows(records) {
    const list = records || []
    return list.map(record => ({
        name: record.practitionerName || record.enterpriseName || record.name || null,
        score: formatOrMissing(record.scoreChange, formatScoreFixed),
        status: record.processStatus || null,
        project: record.sectionName || record.projectName || null
    }))
}

// 企业附加分卡片展示同一条记录的项目、分值、原因和依据。
export function buildBonusCard(records) {
    const list = records || []
    const first = list[0] || {}
    return {
        title: first.projectName || first.sectionName || first.name || null,
        score: formatOrMissing(first.scoreChange, formatScoreTotal),
        desc: first.reason || null,
        rule: first.evidence ? `加分依据：${first.evidence}` : null
    }
}

// 企业信用等级认定记录 → LevelDialog 表格行：类别取 industryCategory（文档未定义枚举，原值直显），
// 为空回退评价体系枚举映射；所属区域取 regionName（缺失回退 regionCode）；
// 文本字段缺失置 null（组件以 missText 显示 '-'）；企业得分缺失保留 null；更新时间取认定时间 determinedAt（缺失回退统计日期 recordDate）
export function buildAssessmentRows(records) {
    const list = records || []
    return list.map(record => ({
        id: record.id,
        grade: record.grade || '',
        name: record.name || null,
        type: record.industryCategory || SCHEME_LABELS[record.scheme] || null,
        region: record.regionName || record.regionCode || null,
        score: isMissing(record.score) ? null : toNum(record.score),
        date: formatCreditDate(record.determinedAt || record.recordDate) || null
    }))
}
