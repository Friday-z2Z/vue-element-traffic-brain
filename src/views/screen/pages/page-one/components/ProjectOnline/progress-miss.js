// 项目进度监管模块接口数据映射（文件名带 -miss 后缀：多人协同防重名）
// 枚举映射来源：《内畅外联接口》「工程在线」章节各接口字段说明（集中维护，便于后端调整时统一修改）
// 数据流约定：组件 data() 以 null / 空数组起步，接口成功后用映射结果覆盖；
// 请求失败 catch 与 meta.dataState === 'NO_DATA' 统一置 null / 空数组（数值位显示 '-'、列表/图表显示空状态，不算错误）；
// 展示字段缺失时返回 null，由组件用 missText 显示 '-'；聚合计算用 toNum 兜底
import { toNum, toRate, getMissYear, getMissMonth, getMissRegionCode } from './miss-utils'
export { missPageParams } from './miss-utils'
import iconProject from '@/assets/page-one/icon-pre-project.png'
import iconProjectDelete from '@/assets/page-one/icon-pre-project-delete.png'

// ── 枚举映射表（来源：接口文档字段说明） ──────────────────────
// 项目类别编码（接口1/3 category 字段枚举）
export const MISS_CATEGORY_LABELS = { continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }
// 灯色编码（接口1/3 light 字段枚举）→ 页面推进状态 key
const MISS_LIGHT_TO_STATUS = { green: 'normal', yellow: 'watch', red: 'lag' }
// 推进状态文案（沿用页面既有口径）
const MISS_STATUS_TEXT = { normal: '正常推进', watch: '需关注', lag: '进度滞后' }
// 行业编码 → 中文名（接口3/14 industryCode 字段枚举）
export const MISS_INDUSTRY_LABELS = {
    road: '公路',
    port: '水运',
    rail: '铁路',
    air: '机场',
    urbanTransit: '轨道交通',
    urbanBus: '城市公交',
    postal: '邮政物流',
    lowAltitude: '低空新基建'
}
// 结构部件类型编码 → 中文名（接口5/8 componentType 字段枚举）
const MISS_COMPONENT_LABELS = {
    roadbed: '路基',
    bridge: '桥梁',
    tunnel: '隧道',
    pavement: '路面',
    land: '征地',
    cable: '管线'
}
// 结构部件配色（沿用页面既有序列色）
const MISS_COMPONENT_COLORS = {
    roadbed: '#3d7cf6',
    bridge: '#2eb267',
    tunnel: '#7159e8',
    pavement: '#f5a623',
    land: '#8fa8c8',
    cable: '#59c8ff'
}
// 批复节点阶段编码 → 中文名（接口10 / 接口5 nodes.stageCode 枚举）
const MISS_STAGE_LABELS = {
    feasibility: '工可批复',
    preliminary: '初设批复',
    constructionDrawing: '施工图批复',
    land: '土地批复',
    permit: '施工许可'
}
// 问题类型编码 → 中文名（接口12 type 字段枚举；配色沿用页面问题类型序列色）
const MISS_ISSUE_TYPE_LABELS = {
    land: '征地拆迁',
    funding: '资金拨付',
    approval: '前期报批',
    construction: '施工建设'
}
const MISS_ISSUE_TYPE_COLORS = { land: '#e05a5a', funding: '#f0b13a', approval: '#4b83e6', construction: '#22c7a5' }
// 前期储备项目状态（接口14 status 枚举）→ 页面在库 / 待删除
const MISS_RESERVE_STATUS = { stock: 'stock', adjusted: 'stock', removed: 'delete' }
// 领域分布配色（沿用页面领域序列色）
const MISS_DOMAIN_COLORS = ['#2b6cf6', '#46a8f5', '#16c1a3', '#8a5cf6', '#18b96d', '#f5a623', '#f7c33f', '#f2647e', '#8fa8c8', '#4dc9e6']

// 灯标签前的圆点是带高光的立体发光球，三种灯各一套渐变与光晕
const lightDot = (light, dark, glow) => ({
    dotBackground: `radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0) 44%), radial-gradient(circle at 62% 70%, ${dark} 0%, ${light} 58%, ${light} 100%)`,
    dotShadow: `0 0 6px ${glow}`
})

// 灯标签样式（彩字浅底 + 高光发光圆点），推进卡片 / 问题监测重点关注卡片复用
export const LIGHT_STYLE = {
    green: {
        text: '绿灯', color: '#1a9e6a', background: 'rgba(26, 158, 106, 0.14)',
        ...lightDot('#2ad48d', '#0e9e63', 'rgba(26, 190, 120, 0.65)')
    },
    yellow: {
        text: '黄灯', color: '#cf9218', background: 'rgba(245, 166, 35, 0.16)',
        ...lightDot('#ffc94d', '#e09a12', 'rgba(245, 175, 45, 0.65)')
    },
    red: {
        text: '红灯', color: '#e05a5a', background: 'rgba(224, 90, 90, 0.14)',
        ...lightDot('#ff7b7b', '#dc4a4a', 'rgba(235, 90, 90, 0.65)')
    }
}

// 台账里没有独立行业字段，按项目名称推断（铁路 / 水运 / 市政，默认公路）
export function inferIndustry(name) {
    const text = String(name || '')
    if (/铁路|高铁|轨道|地铁/.test(text)) return '铁路'
    if (/港|码头|航道|水运/.test(text)) return '水运'
    if (/市政|管网|污水|城市道路/.test(text)) return '市政'
    return '公路'
}

// ── 响应与参数工具 ───────────────────────────────────────────
// 业务数据取数：NO_DATA 视为空数据（返回 null / 空列表，不算错误）
export function missPickData(res) {
    if (!res) return null
    if (res.meta && res.meta.dataState === 'NO_DATA') return null
    return res.data === undefined ? null : res.data
}

export function missPickList(res) {
    const data = missPickData(res)
    if (!data) return []
    if (Array.isArray(data.list)) return data.list
    if (Array.isArray(data)) return data
    return []
}

// 公共筛选参数：year/month 由全局统一入口注入；regionCode 为空（全域）时省略
export function missBaseParams() {
    const params = { year: getMissYear() }
    const month = getMissMonth()
    if (month) params.month = month
    const regionCode = getMissRegionCode()
    if (regionCode) params.regionCode = regionCode
    return params
}

// 金额换算：接口单位为元（CNY），页面展示亿元（保留 2 位）
export function missCnyToYi(value) {
    return Number((toNum(value) / 1e8).toFixed(2))
}

// YYYY-MM-DD / YYYY-MM → YYYY.MM（批复节点月份展示；无法解析时返回 null 由组件 missText 显示 '-'）
function missFormatMonth(text) {
    const matched = String(text || '').match(/^(\d{4})-?(\d{1,2})/)
    return matched ? `${matched[1]}.${matched[2]}` : null
}

// 统计月份 → 展示数字（'2026-06' → 6）
function missMonthNumber() {
    const month = String(getMissMonth() || '')
    const num = Number(month.includes('-') ? month.split('-')[1] : month)
    return num > 0 ? num : null
}

// 详情弹窗「类别」文案：行业编码优先，公路再按名称细分（高速 / 国道 / 省道）
function missCategoryText(name, industryCode) {
    const industry = MISS_INDUSTRY_LABELS[industryCode] || inferIndustry(name)
    if (industry !== '公路') return industry
    const text = String(name || '')
    if (/高速/.test(text)) return '公路·高速公路'
    if (/国道|^G\d+/i.test(text)) return '公路·普通国道'
    if (/省道|^S\d+/i.test(text)) return '公路·普通省道'
    return '公路'
}

// 问题/建议文案归一（'/' 与空串视为缺失，返回 null 由组件 missText 显示 '-'）
function missDetailText(value) {
    const text = String(value === null || value === undefined ? '' : value).replace(/\s+/g, ' ').trim()
    return (!text || text === '/') ? null : text
}

// ── 接口1 总览：面板统计卡 / 伪3D柱 / 推进灯 ─────────────────
// lightCounts 键名为附加属性，按 light 枚举（green/yellow/red）读取
export function mapOverviewCounts(data) {
    const source = data || {}
    const summary = source.projectSummary || {}
    const cat = source.categoryCounts || {}
    const lights = source.lightCounts || {}
    return {
        year: source.year || getMissYear(),
        total: toNum(summary.total),
        started: toNum(summary.startedCount),
        categories: {
            continued: toNum(cat.continued),
            starting: toNum(cat.starting),
            toBuilding: toNum(cat.toBuilding)
        },
        lights: {
            green: toNum(lights.green),
            yellow: toNum(lights.yellow),
            red: toNum(lights.red)
        }
    }
}

export function buildMissStats(overview) {
    const source = overview || {}
    return [
        { key: 'total', label: '全部项目', value: source.total == null ? null : source.total, unit: '个' },
        { key: 'started', label: '已开工', value: source.started == null ? null : source.started, unit: '个' }
    ]
}

export function buildMissBars(overview) {
    return [
        { key: 'continued', label: '续建', value: overview.categories.continued, color: '#4b8bf5' },
        { key: 'starting', label: '促开工', value: overview.categories.starting, color: '#f4a24a' },
        { key: 'toBuilding', label: '促开工转在建', value: overview.categories.toBuilding, color: '#22c7a5' }
    ]
}

export function buildMissStatus(overview) {
    return [
        { key: 'normal', label: '正常推进', value: overview.lights.green, type: 'normal' },
        { key: 'watch', label: '关注', value: overview.lights.yellow, type: 'watch' },
        { key: 'lag', label: '滞后', value: overview.lights.red, type: 'lag' }
    ]
}

// ── 接口3 项目列表行：归一化（供推进 / 问题监测 / 清单复用） ──
export function mapProjectRow(raw) {
    const source = raw || {}
    return {
        id: source.id,
        name: source.name,
        region: source.regionName,
        category: source.category,
        light: source.light,
        industryCode: source.industryCode,
        industry: MISS_INDUSTRY_LABELS[source.industryCode] || inferIndustry(source.name),
        status: source.status,
        // 金额 / 进度字段缺失时保留 null，由组件 missText 显示 '-'（聚合处自行 toNum）
        totalInvestment: source.totalInvestment,
        annualPlan: source.annualPlan,
        monthPlan: source.monthPlan,
        monthActual: source.monthActual,
        cumulativePlan: source.cumulativePlan,
        cumulativeActual: source.cumulativeActual,
        totalInvested: source.totalInvested,
        targetProgress: source.targetProgress,
        physicalProgress: source.physicalProgress,
        baselineProgress: source.baselineProgress,
        plannedStart: source.plannedStart,
        plannedFinish: source.plannedFinish,
        actualStart: source.actualStart,
        // 归一为台账字段名 problems，复用既有问题文本分类函数
        problems: source.problem,
        problem: source.problem,
        suggestion: source.suggestion,
        // 接口仅有责任单位标识（ownerOrgId），缺失时为 null 由组件 missText 显示 '-'
        unit: source.ownerOrgId,
        annualProgressCompletionRate: source.annualProgressCompletionRate,
        cumulativePlanCompletionRate: source.cumulativePlanCompletionRate,
        annualInvestmentCompletionRate: source.annualInvestmentCompletionRate
    }
}

// ── 进度弹窗：类别进度表（接口1 分类别请求聚合） ─────────────
// 开工率沿用页面口径：已开工 / 计划开工（接口 startRate 为 已开工/总数，不直接采用）
export function mapCategoryProgressRows(allData, catDataMap) {
    const rowOf = (key, label, data) => {
        const summary = (data && data.projectSummary) || {}
        const total = toNum(summary.total)
        const plan = toNum(summary.plannedStartCount)
        const started = toNum(summary.startedCount)
        return { key, label, total, plan, started, rate: plan ? Math.round((started / plan) * 100) : 0 }
    }
    const map = catDataMap || {}
    const rows = [
        rowOf('continued', '续建', map.continued),
        rowOf('starting', '促开工', map.starting),
        rowOf('toBuilding', '促开工转在建', map.toBuilding)
    ]
    const totalRow = rowOf('all', '合计', allData)
    return {
        rows,
        summary: { total: totalRow.total, plan: totalRow.plan, started: totalRow.started, rate: totalRow.rate }
    }
}

// ── 进度弹窗：重点项目清单（接口3） ─────────────────────────
export function mapKeyProjects(list) {
    return (list || []).map((raw, i) => {
        const row = mapProjectRow(raw)
        return {
            // 列表序号列展示 1..n（记录 id 仅作内部标识）
            id: i + 1,
            name: row.name,
            category: MISS_CATEGORY_LABELS[row.category] || row.category || null,
            progress: row.annualProgressCompletionRate == null ? null : Math.round(toRate(row.annualProgressCompletionRate)),
            status: MISS_LIGHT_TO_STATUS[row.light] || null
        }
    })
}

// ── 投资监管：汇总表（接口1 investmentSummary） ──────────────
export function mapInvestSummary(data) {
    const source = data || {}
    const inv = source.investmentSummary || {}
    const monthNum = missMonthNumber()
    // 单字段缺失返回 null，由组件 missText 显示 '-'
    const monthPlanYi = inv.monthPlan == null ? null : missCnyToYi(inv.monthPlan)
    const monthActualYi = inv.monthActual == null ? null : missCnyToYi(inv.monthActual)
    return [
        {
            key: 'year',
            label: `${source.year || getMissYear()}年计划投资`,
            plan: inv.annualPlan == null ? null : missCnyToYi(inv.annualPlan),
            done: inv.cumulativeActual == null ? null : missCnyToYi(inv.cumulativeActual),
            rate: inv.annualInvestmentCompletionRate == null ? null : `${toRate(inv.annualInvestmentCompletionRate).toFixed(1)}%`
        },
        {
            key: 'month',
            label: `${monthNum || '-'}月计划/完成`,
            plan: monthPlanYi,
            done: monthActualYi,
            rate: monthPlanYi == null ? null : `${monthPlanYi ? ((monthActualYi || 0) / monthPlanYi * 100).toFixed(1) : '0.0'}%`
        }
    ]
}

// ── 投资监管：项目卡片（接口3） ──────────────────────────────
export function mapInvestProjects(list) {
    const metricOf = (key, label, value, color) => ({
        key,
        label,
        // 缺失时为 null，由组件 missText 显示 '-'
        value: value == null ? null : missCnyToYi(value),
        color
    })
    return (list || []).map(raw => {
        const source = raw || {}
        return {
            id: source.id,
            name: source.name,
            tags: [source.regionName, MISS_CATEGORY_LABELS[source.category]].filter(Boolean),
            status: MISS_LIGHT_TO_STATUS[source.light] || null,
            industry: MISS_INDUSTRY_LABELS[source.industryCode] || inferIndustry(source.name),
            metricGroups: [
                [metricOf('yearPlan', '年度计划', source.annualPlan, '#3d7cf6')],
                [
                    metricOf('totalPlan', '累计计划', source.cumulativePlan, '#22c7a5'),
                    metricOf('totalDone', '累计实际', source.cumulativeActual, '#22c7a5')
                ],
                [
                    metricOf('monthPlan', '当月计划', source.monthPlan, '#f5a623'),
                    metricOf('monthDone', '当月实际', source.monthActual, '#ffc93c')
                ]
            ]
        }
    })
}

// ── 项目推进：卡片列表（接口3 + 接口10 节点） ────────────────
export function mapAdvanceCards(list, category, stagesByProject) {
    const isStarting = category === 'starting'
    return (list || []).map((row, i) => {
        const stageInfo = isStarting && stagesByProject ? stagesByProject[row.id] : null
        return {
            id: row.id,
            seq: String(i + 1).padStart(2, '0'),
            name: row.name,
            amount: row.totalInvestment == null ? null : missCnyToYi(row.totalInvestment).toFixed(2),
            lightKey: row.light || null,
            light: LIGHT_STYLE[row.light] || null,
            // 接口无「公路/高速公路」二级标签，行业标签取行业编码映射
            tags: [row.industry || MISS_INDUSTRY_LABELS[row.industryCode] || inferIndustry(row.name)].filter(Boolean),
            stages: stageInfo ? stageInfo.nodes : null,
            stageFill: stageInfo ? stageInfo.fillPercent : 0,
            targetRate: row.targetProgress == null ? null : toRate(row.targetProgress),
            actualRate: row.physicalProgress == null ? null : toRate(row.physicalProgress),
            industry: row.industry
        }
    })
}

// ── 接口10 批复节点：按项目分组为时间轴节点 ──────────────────
function missStageNodes(records) {
    const items = (records || []).map((node, i) => ({
        key: node.stageCode || `stage-${i}`,
        label: MISS_STAGE_LABELS[node.stageCode] || node.name || null,
        shortLabel: MISS_STAGE_LABELS[node.stageCode] || node.name || null,
        month: missFormatMonth(node.actualDate || node.plannedDate),
        done: node.status === 'completed'
    }))
    let reached = -1
    items.forEach((node, i) => {
        if (node.done) reached = i
    })
    items.forEach((node, i) => {
        node.done = i <= reached
    })
    const span = items.length > 1 ? 80 / (items.length - 1) : 0
    return { nodes: items, reached, fillPercent: Math.max(0, reached) * span }
}

export function mapStagesByProject(records) {
    const grouped = {}
    const list = records || []
    list.forEach(record => {
        const id = record && record.projectId
        if (!id) return
        if (!grouped[id]) grouped[id] = []
        grouped[id].push(record)
    })
    const result = {}
    Object.keys(grouped).forEach(id => {
        // 按计划日期升序排列，保证时间轴顺序
        const items = grouped[id].slice().sort((a, b) =>
            String(a.plannedDate || '').localeCompare(String(b.plannedDate || ''))
        )
        result[id] = missStageNodes(items)
    })
    return result
}

// ── 促开工转在建：顶部汇总（接口3 按类别过滤后求和） ─────────
export function mapToBuildingStats(list) {
    const sum = key => (list || []).reduce((s, p) => s + toNum(p[key]), 0)
    return {
        count: (list || []).length,
        totalInvest: missCnyToYi(sum('totalInvestment')).toFixed(2),
        yearPlan: missCnyToYi(sum('annualPlan')).toFixed(2),
        halfYear: missCnyToYi(sum('cumulativeActual')).toFixed(2)
    }
}

// ── 结构 / 前置条件：接口5 内嵌列表，接口8 兜底 ──────────────
function missStructuresOf(detail, components) {
    let source = (detail.structures || []).map((item, i) => ({
        key: `${item.name || item.componentType}-${i}`,
        label: item.name || MISS_COMPONENT_LABELS[item.componentType] || null,
        value: item.actualProgress == null ? null : toRate(item.actualProgress),
        color: MISS_COMPONENT_COLORS[item.componentType] || ['#3d7cf6', '#2eb267', '#7159e8', '#f5a623'][i % 4]
    }))
    if (!source.length && components && components.length) {
        source = components
            .filter(item => ['roadbed', 'bridge', 'tunnel', 'pavement'].includes(item.componentType))
            .map((item, i) => ({
                key: `${item.name || item.componentType}-${i}`,
                label: item.name || MISS_COMPONENT_LABELS[item.componentType] || null,
                value: item.actualProgress == null ? null : toRate(item.actualProgress),
                color: MISS_COMPONENT_COLORS[item.componentType] || ['#3d7cf6', '#2eb267', '#7159e8', '#f5a623'][i % 4]
            }))
    }
    return source.slice(0, 4)
}

function missPreconditionsOf(detail, components) {
    let source = (detail.preconditions || []).map((item, i) => ({
        key: item.name || `pre-${i}`,
        label: item.name || null,
        target: item.targetProgress == null ? null : toRate(item.targetProgress),
        actual: item.actualProgress == null ? null : toRate(item.actualProgress)
    }))
    if (!source.length && components && components.length) {
        // 接口8：征地（land）/ 管线（cable）迁改记录作为前置条件兜底
        source = components
            .filter(item => ['land', 'cable'].includes(item.componentType))
            .map((item, i) => ({
                key: item.name || `${item.componentType}-${i}`,
                label: MISS_COMPONENT_LABELS[item.componentType] || item.name || null,
                target: item.targetProgress == null ? null : toRate(item.targetProgress),
                actual: item.actualProgress == null ? null : toRate(item.actualProgress)
            }))
    }
    return source
}

// ── 续建 / 促开工转在建 详情弹窗（接口5，接口8 兜底） ────────
export function mapAdvanceDetail(detail, components, type = 'continued') {
    const source = detail || {}
    const meta = type === 'toBuilding' ? { label: '促开工转在建' } : { label: '续建项目' }

    const structures = missStructuresOf(source, components)
    const annualTarget = source.targetProgress == null ? null : toRate(source.targetProgress)
    // 总体形象进度：缺失时按结构分项均值兜底，再退年度目标
    const structureAverage = structures.length
        ? +(structures.reduce((sum, item) => sum + (item.value || 0), 0) / structures.length).toFixed(1)
        : null
    const totalImage = source.physicalProgress != null
        ? toNum(source.physicalProgress)
        : (structureAverage != null ? structureAverage : annualTarget)
    const endOf2025 = source.baselineProgress == null ? null : toNum(source.baselineProgress)
    // 「1-6月完成占年度需完成」=（总体进度 - 2025年底）÷（年度目标 - 2025年底）
    const extraRate = annualTarget != null && endOf2025 != null && totalImage != null && annualTarget > endOf2025
        ? +(((totalImage - endOf2025) / (annualTarget - endOf2025)) * 100).toFixed(1)
        : null

    return {
        typeLabel: meta.label,
        name: source.name,
        category: missCategoryText(source.name, source.industryCode),
        planDuration: source.plannedStart && source.plannedFinish
            ? `${String(source.plannedStart).slice(0, 10)} ~ ${String(source.plannedFinish).slice(0, 10)}`
            : null,
        // 港口等非线形项目没有路线长度，返回 null 由弹窗显示 '-'
        routeLength: source.routeLength == null ? null : toNum(source.routeLength).toFixed(1),
        totalInvest: source.totalInvestment == null ? null : missCnyToYi(source.totalInvestment).toFixed(2),
        unit: source.ownerOrgId,
        annualTarget,
        totalImage,
        endOf2025,
        extraRate,
        imageRows: [
            { key: 'target', label: '年度形象进度目标', value: annualTarget },
            { key: 'total', label: '总体形象进度', value: totalImage },
            { key: 'end2025', label: '截止2025年底', value: endOf2025 }
        ],
        preconditions: missPreconditionsOf(source, components),
        // 无结构台账数据时返回空数组，由弹窗显示空状态（不造假数据）
        structures,
        problem: missDetailText(source.problem)
    }
}

// ── 促开工转在建详情弹窗（接口5 + 接口8 兜底） ───────────────
export function mapToBuildingDetail(detail, components) {
    const source = detail || {}
    const base = mapAdvanceDetail(source, components, 'toBuilding')
    // 二季度目标：接口无该字段，按年度形象进度计划的半年进度估算口径
    const q2Target = base.annualTarget == null ? null : Math.round(base.annualTarget * 0.5)
    // 结构进度条按最高值放大 1.8 倍作为量程，避免低值条过短
    const maxStructure = base.structures.reduce((max, item) => Math.max(max, item.value || 0), 0)
    const barRef = Math.max(20, Math.ceil(maxStructure * 1.8))
    const structures = base.structures.map(item => ({
        ...item,
        target: item.value == null ? null : Math.max(0, Math.round(item.value * 0.6)),
        width: item.value == null ? 0 : Math.min(100, +(item.value / barRef * 100).toFixed(1))
    }))
    const yiText = value => (value == null ? null : `${missCnyToYi(value)}亿元`)
    return {
        ...base,
        q2Target,
        structures,
        statCards: [
            { key: 'plan', label: `${getMissYear()}年形象进度计划`, value: base.annualTarget == null ? null : `${base.annualTarget}%` },
            { key: 'total', label: '总体形象进度（6月实际）', value: base.totalImage == null ? null : `${base.totalImage}%` },
            { key: 'extra', label: '1-6月完成占年度需完成', value: base.extraRate == null ? null : `${Math.round(base.extraRate)}%`, tone: 'orange' }
        ],
        imageRows: [
            { key: 'plan', label: `${getMissYear()}年形象进度计划`, value: base.annualTarget },
            { key: 'total', label: '总体形象进度', value: base.totalImage },
            { key: 'q2', label: '二季度目标', value: q2Target }
        ],
        investmentRows: [
            { key: 'totalInvest', label: '总投资', value: yiText(source.totalInvestment), strong: true },
            { key: 'yearPlan', label: `${getMissYear()}年投资计划`, value: yiText(source.annualPlan) },
            { key: 'cumPlan', label: '1-6月计划投资', value: yiText(source.cumulativePlan) },
            { key: 'cumActual', label: '1-6月实际上报', value: yiText(source.cumulativeActual), highlight: true },
            { key: 'totalInvested', label: '开工以来累计完成', value: yiText(source.totalInvested) }
        ],
        problem: missDetailText(source.problem)
    }
}

// ── 促开工详情弹窗（接口5 nodes） ────────────────────────────
export function mapStartingDetail(detail) {
    const source = detail || {}
    const stageInfo = missStageNodes(source.nodes)
    return {
        name: source.name,
        category: missCategoryText(source.name, source.industryCode),
        region: source.regionName,
        planStart: source.plannedStart,
        unit: source.ownerOrgId,
        nodes: stageInfo.nodes,
        stageFill: stageInfo.fillPercent,
        figures: [
            { key: 'totalInvest', label: '总投资', value: source.totalInvestment == null ? null : missCnyToYi(source.totalInvestment).toFixed(2), unit: '亿元' },
            { key: 'yearPlan', label: `${getMissYear()} 年计划投资`, value: source.annualPlan == null ? null : missCnyToYi(source.annualPlan).toFixed(1), unit: '亿元' },
            { key: 'routeLength', label: '路线总长 / 规模', value: source.routeLength == null ? null : toNum(source.routeLength).toFixed(1), unit: '千米' }
        ],
        problem: missDetailText(source.problem),
        suggestion: missDetailText(source.suggestion)
    }
}

// ── 投资进度详情弹窗（接口5，接口8 兜底） ────────────────────
export function mapInvestProjectDetail(detail, components) {
    const source = detail || {}
    const statusKey = MISS_LIGHT_TO_STATUS[source.light] || null
    const yiText = value => (value == null ? null : `${missCnyToYi(value)}亿`)
    const figures = [
        { key: 'yearPlan', label: '年度计划', value: yiText(source.annualPlan) },
        { key: 'totalPlan', label: '累计计划', value: yiText(source.cumulativePlan) },
        { key: 'totalDone', label: '累计实际', value: yiText(source.cumulativeActual) },
        { key: 'monthPlan', label: '当月计划', value: yiText(source.monthPlan) },
        { key: 'monthDone', label: '当月实际', value: yiText(source.monthActual) },
        { key: 'started', label: '开工累计', value: yiText(source.totalInvested) }
    ]
    const preconditions = missPreconditionsOf(source, components).map(item => ({
        ...item,
        value: item.actual,
        width: item.actual == null ? 0 : Math.min(100, Math.max(0, item.actual))
    }))
    // 无结构台账数据时返回空数组，由弹窗显示空状态（不造假数据）
    const structures = missStructuresOf(source, components)
    return {
        id: source.id,
        code: source.recordCode,
        updated: source.recordDate ? String(source.recordDate).slice(0, 7) : null,
        name: source.name,
        status: statusKey ? MISS_STATUS_TEXT[statusKey] : null,
        statusTone: statusKey,
        planDuration: source.plannedStart && source.plannedFinish
            ? `${String(source.plannedStart).slice(0, 10)} ~ ${String(source.plannedFinish).slice(0, 10)}`
            : null,
        routeLength: source.routeLength == null ? null : toNum(source.routeLength).toFixed(1),
        unit: source.ownerOrgId,
        figures,
        imageProgress: source.physicalProgress == null ? null : toRate(source.physicalProgress),
        preconditions,
        structures,
        problem: missDetailText(source.problem),
        totalInvest: source.totalInvestment == null ? null : missCnyToYi(source.totalInvestment).toFixed(2)
    }
}

// ── 前期进度：总览（接口15）+ 清单（接口14） ─────────────────
export function mapReserveStats(overview, list) {
    const source = overview || {}
    const rows = list || []
    const industries = new Set(rows.map(item => item && item.industryCode).filter(Boolean))
    return [
        { key: 'count', value: String(toNum(source.total)), unit: '个', label: '前期谋划项目' },
        { key: 'invest', value: missCnyToYi(source.totalInvestment).toFixed(1), unit: '亿元', label: '总投资' },
        { key: 'fields', value: String(industries.size), unit: '类', label: '覆盖领域' },
        // 百亿级 = 总投资 ≥ 100 亿元（1e10 元）
        { key: 'hundred', value: String(rows.filter(item => toNum(item && item.totalInvestment) >= 1e10).length), unit: '个', label: '百亿级项目' }
    ]
}

export function mapReserveDomains(list) {
    const counts = {}
    const rows = list || []
    rows.forEach(item => {
        const key = (item && item.industryCode) || 'other'
        counts[key] = (counts[key] || 0) + 1
    })
    const total = rows.length || 1
    return Object.keys(counts)
        .map((key, i) => ({
            key,
            name: MISS_INDUSTRY_LABELS[key] || '其他领域',
            value: counts[key],
            percent: Math.round(counts[key] / total * 100),
            color: MISS_DOMAIN_COLORS[i % MISS_DOMAIN_COLORS.length]
        }))
        .sort((a, b) => b.value - a.value)
}

// 投资规模分布（横条按最大档位归一）
export function mapReserveScales(list) {
    const buckets = { gt100: 0, '50to100': 0, '10to50': 0, lt10: 0 }
    const rows = list || []
    rows.forEach(item => {
        const yi = missCnyToYi(item && item.totalInvestment)
        if (yi >= 100) buckets.gt100 += 1
        else if (yi >= 50) buckets['50to100'] += 1
        else if (yi >= 10) buckets['10to50'] += 1
        else buckets.lt10 += 1
    })
    const barRef = Math.max(1, buckets.gt100, buckets['50to100'], buckets['10to50'], buckets.lt10)
    return {
        barRef,
        rows: [
            { key: 'gt100', label: '≥100亿', value: buckets.gt100, color: '#f2647e' },
            { key: '50to100', label: '50-100亿', value: buckets['50to100'], color: '#f59522' },
            { key: '10to50', label: '10-50亿', value: buckets['10to50'], color: '#f7c33f' },
            { key: 'lt10', label: '<10亿', value: buckets.lt10, color: '#22b573' }
        ]
    }
}

export function mapReserveProjects(list) {
    return (list || [])
        .map((item, i) => {
            const source = item || {}
            const status = MISS_RESERVE_STATUS[source.status] || null
            return {
                seq: String(i + 1).padStart(2, '0'),
                name: source.name,
                amount: source.totalInvestment == null ? null : missCnyToYi(source.totalInvestment),
                tags: [MISS_INDUSTRY_LABELS[source.industryCode] || null].filter(Boolean),
                // 接口仅有责任单位标识（orgId），缺失时为 null 由组件 missText 显示 '-'
                org: source.regionName || source.orgId || null,
                status,
                key: source.id || `reserve-${i + 1}`,
                icon: status === 'delete' ? iconProjectDelete : iconProject,
                statusText: status === 'delete' ? '待删除' : (status ? '在库' : null),
                isDelete: status === 'delete'
            }
        })
        .sort((a, b) => (b.amount || 0) - (a.amount || 0))
}

// ── 问题监测：状态分布（接口4）/ 类型分布（接口12） ──────────
export function mapIssueStatusDist(overview) {
    const source = overview || {}
    const pending = toNum(source.pendingCount)
    const processing = toNum(source.processingCount)
    const disposed = toNum(source.disposedCount)
    const total = toNum(source.total) || pending + processing + disposed
    return {
        total,
        center: total,
        items: [
            { key: 'pending', label: '待处理', color: '#4b83e6', value: pending },
            { key: 'processing', label: '办理中', color: '#f5a623', value: processing },
            { key: 'disposed', label: '已处置', color: '#22c7a5', value: disposed }
        ]
    }
}

export function mapIssueTypes(records) {
    const counts = {}
    const list = records || []
    list.forEach(item => {
        const key = (item && item.type) || 'construction'
        counts[key] = (counts[key] || 0) + 1
    })
    return Object.keys(MISS_ISSUE_TYPE_LABELS).map(key => ({
        key,
        label: MISS_ISSUE_TYPE_LABELS[key],
        color: MISS_ISSUE_TYPE_COLORS[key],
        value: counts[key] || 0
    }))
}

// ── 问题监测：亮灯总览 / 分类统计 / 重点关注（基于接口3 项目行） ─
// none 暂无问题 / listed 详见问题清单 / resolved 已化解·正常推进 / issue 有具体问题
export function missClassifyProblem(text) {
    const v = String(text || '').trim()
    if (!v || v === '/' || v.startsWith('暂无')) return 'none'
    if (v.startsWith('详见')) return 'listed'
    if (/已化解|已协调进场|已复工|恢复正常|无实际性影响/.test(v)) return 'resolved'
    return 'issue'
}

// 亮灯总览：格子按红→黄→绿排列，黄灯及以上（红+黄）在头部以粉色底强调
export function mapLightOverview(list) {
    const rows = list || []
    const counts = { green: 0, yellow: 0, red: 0 }
    rows.forEach(p => {
        if (counts[p && p.light] != null) counts[p.light] += 1
    })
    const total = rows.length
    const rank = { red: 0, yellow: 1, green: 2 }
    const percent = n => (total ? (n / total * 100).toFixed(1) : '0.0')
    return {
        total,
        alertCount: counts.red + counts.yellow,
        greenRate: percent(counts.green),
        cells: rows
            .filter(p => rank[p && p.light] != null)
            .slice()
            .sort((a, b) => rank[a.light] - rank[b.light])
            .map((p, i) => ({ id: `${p.id}-${i}`, light: p.light })),
        legend: [
            { key: 'green', label: '绿灯', value: counts.green, percent: percent(counts.green), color: '#1a9e6a' },
            { key: 'yellow', label: '黄灯', value: counts.yellow, percent: percent(counts.yellow), color: '#d69518' },
            { key: 'red', label: '红灯', value: counts.red, percent: percent(counts.red), color: '#e35a72' }
        ]
    }
}

// 亮灯分类统计（按项目类型逐行统计灯色）
const LIGHT_CATEGORY_ROWS = [
    { label: '续建项目', sub: '按投资完成率', categories: ['continued'] },
    { label: '促开工项目', sub: '按节点报批', categories: ['starting'] },
    { label: '促开工转在建', sub: '按节点报批', categories: ['toBuilding'] }
]

const LIGHT_SEGMENT_META = [
    { key: 'green', label: '绿', color: '#1a9e6a' },
    { key: 'yellow', label: '黄', color: '#cf9218' },
    { key: 'red', label: '红', color: '#e05a5a' }
]

export function mapLightCategoryRows(list) {
    const rows = list || []
    return LIGHT_CATEGORY_ROWS.map(row => {
        const counts = { green: 0, yellow: 0, red: 0 }
        rows.filter(p => p && row.categories.includes(p.category)).forEach(p => {
            if (counts[p.light] != null) counts[p.light] += 1
        })
        // 右侧计数胶囊与分段条仅展示非零灯色
        const countsList = LIGHT_SEGMENT_META
            .filter(meta => counts[meta.key] > 0)
            .map(meta => ({ ...meta, value: counts[meta.key] }))
        return { ...row, ...counts, countsList }
    })
}

// 重点关注项目（有问题的项目，红→黄→绿排序）；红灯卡使用警示底图，黄灯/绿灯卡使用常规底图
const FOCUS_LIGHT_TEXT = { red: '红灯', yellow: '黄灯', green: '重点关注' }

export function mapFocusProjects(list) {
    const rows = list || []
    const rank = { red: 0, yellow: 1, green: 2 }
    return rows
        .filter(p => p && missClassifyProblem(p.problems) !== 'none' && FOCUS_LIGHT_TEXT[p.light])
        .slice()
        .sort((a, b) => (rank[a.light] ?? 3) - (rank[b.light] ?? 3))
        .map(p => ({
            id: p.id,
            name: p.name,
            unit: p.unit,
            light: p.light,
            lightStyle: LIGHT_STYLE[p.light],
            lightText: FOCUS_LIGHT_TEXT[p.light],
            text: String(p.problems || '').trim().replace(/\s+/g, ' ')
        }))
}
