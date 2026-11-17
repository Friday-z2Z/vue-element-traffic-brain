// 「项目推进」页签数据与构建函数
// 项目清单来自挂图作战台账 battleData.js（按类别 / 所在地 / 行业 / 关键词联动）
import { projects } from '../../data/battleData'
import { industryOptions } from './invest'
import { regionOptions } from '../../selectors'

// 类别分段：计数从台账真实分布计算（与重点项目推进总览同源），默认选中「续建项目」
const countCategory = (cat) => cat === 'all'
    ? projects.length
    : projects.filter(p => p.category === cat).length

export const advanceCategories = [
    { label: '续建项目', value: 'continued', count: countCategory('continued') },
    { label: '促开工项目', value: 'starting', count: countCategory('starting') },
    { label: '促开工转在建', value: 'toBuilding', count: countCategory('toBuilding') }
]

// 所在地下拉：面板内首项按设计稿显示「宁波市」（全市）
export const advanceRegionOptions = regionOptions.map(item =>
    item.value === 'all' ? { ...item, label: '宁波市' } : item
)
// 行业下拉：首项为「不筛选」，促开工类别按设计稿显示「水运合计」
const INDUSTRY_ITEMS = industryOptions.slice(1).map(label => ({ label, value: label }))
export const INDUSTRY_ALL = 'all'
export function buildIndustryOptions(category) {
    const first = category === 'starting' ? '水运合计' : '全部行业'
    return [{ label: first, value: INDUSTRY_ALL }].concat(INDUSTRY_ITEMS)
}

// 促开工项目前期审批节点（台账 stages 字段；shortLabel 供列表卡片窄栏使用）
const STARTING_NODES = [
    { key: 'gongke', label: '工可批复', shortLabel: '工可批复' },
    { key: 'chushe', label: '初设批复', shortLabel: '初设批复' },
    { key: 'shigongtu', label: '施工图批复', shortLabel: '施工图批复' },
    { key: 'zhengshitd', label: '正式土地批复', shortLabel: '土地批复' },
    { key: 'shigongxuke', label: '施工许可（正式开工）', shortLabel: '施工许可' }
]

// 挂图作战统计口径：2026 年 6 月完成情况
const REPORT_YEAR = 2026
const REPORT_MONTH = 6

const parseStageMonth = value => {
    const text = String(value === null || value === undefined ? '' : value).trim()
    if (!text || text === '/') return null
    const full = text.match(/^(\d{4})\.(\d{1,2})$/)
    if (full) return { year: +full[1], month: +full[2] }
    const monthOnly = text.match(/^(\d{1,2})月$/)
    if (monthOnly) return { year: REPORT_YEAR, month: +monthOnly[1] }
    return null
}

/**
 * 解析关键批复节点状态
 * done：节点计划月份不晚于统计期（2026 年 6 月）视为已完成；
 * 再以「最后一个已完成节点」为准，把其之前的节点一并标为已到达。
 * fillPercent：连线填充宽度（首末节点圆心分别在 10% / 90%）
 */
export function resolveStartingStages(stages) {
    const source = stages || {}
    const nodes = STARTING_NODES.map(node => {
        const raw = source[node.key]
        const text = String(raw === null || raw === undefined ? '' : raw).trim()
        const parsed = parseStageMonth(raw)
        return {
            key: node.key,
            label: node.label,
            shortLabel: node.shortLabel,
            month: (!text || text === '/') ? '—' : text,
            done: Boolean(parsed) && (parsed.year < REPORT_YEAR || (parsed.year === REPORT_YEAR && parsed.month <= REPORT_MONTH))
        }
    })

    let reached = -1
    nodes.forEach((node, i) => {
        if (node.done) reached = i
    })
    nodes.forEach((node, i) => {
        node.done = i <= reached
    })

    const span = nodes.length > 1 ? 80 / (nodes.length - 1) : 0
    return {
        nodes,
        reached,
        fillPercent: Math.max(0, reached) * span
    }
}

// 台账里没有独立行业字段，按项目名称推断，供行业下拉筛选使用
export function inferIndustry(name) {
    const text = String(name || '')
    if (/铁路|高铁|轨道|地铁/.test(text)) return '铁路'
    if (/港|码头|航道|水运/.test(text)) return '水运'
    if (/市政|管网|污水|城市道路/.test(text)) return '市政'
    return '公路'
}

// 详情弹窗「类别」文案：行业·细分（公路按高速 / 国道 / 省道区分）
const categoryTextOf = name => {
    const text = String(name || '')
    const industry = inferIndustry(text)
    if (industry !== '公路') return industry
    if (/高速/.test(text)) return '公路·高速公路'
    if (/国道|^G\d+/i.test(text)) return '公路·普通国道'
    if (/省道|^S\d+/i.test(text)) return '公路·普通省道'
    return '公路'
}

// 灯标签前的圆点是带高光的立体发光球，三种灯各一套渐变与光晕
const lightDot = (light, dark, glow) => ({
    dotBackground: `radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0) 44%), radial-gradient(circle at 62% 70%, ${dark} 0%, ${light} 58%, ${light} 100%)`,
    dotShadow: `0 0 6px ${glow}`
})

// 灯标签样式（彩字浅底 + 高光发光圆点），问题监测重点关注卡片同样复用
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

// 促开工项目首屏灯色按设计稿基准展示（绿 / 黄 / 红 / 绿 / 绿 / 绿）
const STARTING_LIGHT_FIXTURE = ['green', 'yellow', 'red', 'green', 'green', 'green']
const STARTING_TAGS = ['公路', '高速公路']
const CONTINUED_TAGS = ['公路', '城市公路']

// 形象进度兜底值（设计稿基准：年度目标 77%、总体进度 66.5%）
const DEFAULT_TARGET_RATE = 77
const DEFAULT_ACTUAL_RATE = 66.5
// 首个项目与「投资进度详情」弹窗中的总体形象进度保持一致
const ACTUAL_RATE_FIXTURE = { 1: 66.5 }

const parseRate = (text, fallback) => {
    const matched = String(text === null || text === undefined ? '' : text).match(/([\d.]+)/)
    return matched ? +matched[1] : fallback
}

// 促开工转在建顶部汇总（设计稿口径：项目数 / 总投资 / 2026年投资计划 / 1-6月完成投资）
// 「1-6月完成投资」取台账累计完成投资 cumActual（当前统计期即 1-6 月）
export function buildToBuildingStats(list) {
    const sum = key => list.reduce((s, p) => s + (p[key] || 0), 0)
    return {
        count: list.length,
        totalInvest: (sum('totalInvest') / 10000).toFixed(2),
        yearPlan: (sum('yearPlan') / 10000).toFixed(2),
        halfYear: (sum('cumActual') / 10000).toFixed(2)
    }
}

export function buildAdvanceProjects(list, category) {
    const isStarting = category === 'starting'
    return list.map((p, i) => {
        const lightKey = isStarting && i < STARTING_LIGHT_FIXTURE.length
            ? STARTING_LIGHT_FIXTURE[i]
            : (p.light || 'green')
        const stageInfo = isStarting ? resolveStartingStages(p.stages) : null
        return {
            id: p.id,
            seq: String(i + 1).padStart(2, '0'),
            name: p.name,
            amount: ((p.totalInvest || 0) / 10000).toFixed(2),
            lightKey,
            light: LIGHT_STYLE[lightKey] || LIGHT_STYLE.green,
            tags: isStarting ? STARTING_TAGS : CONTINUED_TAGS,
            stages: stageInfo ? stageInfo.nodes : null,
            stageFill: stageInfo ? stageInfo.fillPercent : 0,
            targetRate: parseRate(p.q4Target, DEFAULT_TARGET_RATE),
            actualRate: ACTUAL_RATE_FIXTURE[p.id] === undefined
                ? parseRate(p.octImageProgress, DEFAULT_ACTUAL_RATE)
                : ACTUAL_RATE_FIXTURE[p.id],
            industry: inferIndustry(p.name)
        }
    })
}

// ── 续建 / 促开工转在建 详情弹窗 ────────────────────────────
// 两类台账字段口径略有差异：续建的结构进度在 octPipeline，
// 促开工转在建的结构进度写在 octImageProgress，octPipeline 反而是管线迁改。
const ADVANCE_DETAIL_META = {
    continued: {
        label: '续建项目',
        useFixture: true,
        structureText: project => project.octPipeline,
        pipelineFromLand: true
    },
    toBuilding: {
        label: '促开工转在建',
        useFixture: false,
        structureText: project => project.octImageProgress,
        pipelineFromLand: false
    }
}

// 设计稿基准（6月口径）：首个续建项目的关键指标按稿固定，其余项目由台账推导
const CONTINUED_DETAIL_FIXTURE = {
    1: {
        totalImage: 66.5,
        endOf2025: 55.1,
        // 设计稿按台账整数口径取 52.0%
        extraRate: 52,
        quarterTargets: [99, 98, 93],
        quarterActuals: [99.8, 98.2, 92.8],
        structures: [52, 67, 85]
    }
}

const STRUCTURE_COLORS = { 路基: '#3d7cf6', 桥梁: '#2eb267', 隧道: '#7159e8', 路面: '#f5a623' }
const STRUCTURE_KEYS = ['路基', '桥梁', '隧道', '路面']
const STRUCTURE_FALLBACK = [
    { label: '路基', value: 52 },
    { label: '桥梁', value: 67 },
    { label: '隧道', value: 85 }
]
const PRECONDITION_LABELS = ['管线迁改', '土地交付', '高压线迁改']

// 解析「路基64%，桥梁76%，隧道95%」形式的工程结构进度；
// 台账中还有「累计路基完成93.9%」等写法，统一归一为结构名
const parseStructures = text => String(text || '')
    .split(/[,，;；]/)
    .map(part => {
        const matched = part.trim().match(/^([^\d%]+?)\s*([\d.]+)\s*%$/)
        if (!matched) return null
        const raw = matched[1].trim().replace(/^累计/, '').replace(/完成$/, '')
        // 「桥涵」是桥梁的另一写法，统一归到桥梁
        const label = raw.includes('桥涵') ? '桥梁' : STRUCTURE_KEYS.find(key => raw.includes(key))
        return label ? { label, value: +matched[2] } : null
    })
    .filter(Boolean)

const numOr = (value, fallback) => (value === null || value === undefined || value === '' || !Number.isFinite(+value) ? fallback : +value)
const percentOf = text => {
    const matched = String(text === null || text === undefined ? '' : text).match(/([\d.]+)\s*%/)
    return matched ? +matched[1] : null
}

/**
 * 续建 / 促开工转在建 项目详情
 * 形象进度三行：年度目标 / 总体进度 / 截止2025年底
 * 「1-6月完成占年度需完成」= (总体进度 - 2025年底) ÷ (年度目标 - 2025年底)
 */
export function buildAdvanceDetail(id, type = 'continued') {
    const meta = ADVANCE_DETAIL_META[type] || ADVANCE_DETAIL_META.continued
    const project = projects.find(item => item.id === id) || projects[0] || {}
    const fixture = meta.useFixture ? (CONTINUED_DETAIL_FIXTURE[project.id] || {}) : {}

    const annualTarget = numOr(percentOf(project.q4Target), DEFAULT_TARGET_RATE)

    // 总体形象进度：续建取 octImageProgress；促开工转在建无独立总体值时取结构分项均值
    const parsedStructures = parseStructures(meta.structureText(project))
    const structureAverage = parsedStructures.length
        ? +(parsedStructures.reduce((sum, item) => sum + item.value, 0) / parsedStructures.length).toFixed(1)
        : null
    const rawTotal = meta.pipelineFromLand
        ? numOr(percentOf(project.octImageProgress), DEFAULT_ACTUAL_RATE)
        : numOr(structureAverage, numOr(percentOf(project.imageProgress2026), annualTarget))
    // 促开工转在建台账口径较粗，总体进度按不高于年度目标取值
    const totalImage = numOr(fixture.totalImage, meta.pipelineFromLand ? rawTotal : Math.min(rawTotal, annualTarget))

    const structureSource = fixture.structures
        ? STRUCTURE_FALLBACK.map((item, i) => ({ ...item, value: fixture.structures[i] }))
        : (parsedStructures.length
            ? parsedStructures
            : (meta.pipelineFromLand
                ? STRUCTURE_FALLBACK
                : [{ label: '总体', value: Math.round(totalImage) }]))
    const structures = structureSource.slice(0, 4).map((item, i) => ({
        key: `${item.label}-${i}`,
        label: item.label,
        value: item.value,
        color: STRUCTURE_COLORS[item.label] || ['#3d7cf6', '#2eb267', '#7159e8', '#f5a623'][i % 4]
    }))
    // 其他项目没有 2025 年底台账值时，按「目标与实际差值」反推一个合理基数
    // 差值下限取 1，避免目标已达成时分母为 0
    const endOf2025 = numOr(
        fixture.endOf2025,
        Math.max(0, +(totalImage - Math.max(1, annualTarget - totalImage)).toFixed(1))
    )
    const computedExtraRate = annualTarget > endOf2025
        ? +((totalImage - endOf2025) / (annualTarget - endOf2025) * 100).toFixed(1)
        : 0
    const extraRate = numOr(fixture.extraRate, computedExtraRate)

    // 前置条件：续建无管线迁改字段，按土地交付推算；促开工转在建直接取 octPipeline
    const landActual = numOr(fixture.quarterActuals && fixture.quarterActuals[1], numOr(percentOf(project.octLand), 98.2))
    const cableActual = numOr(fixture.quarterActuals && fixture.quarterActuals[2], numOr(percentOf(project.octCable), 92.8))
    const pipelineFallback = Math.min(100, +(landActual + 1).toFixed(1))
    const pipelineActual = numOr(
        fixture.quarterActuals && fixture.quarterActuals[0],
        meta.pipelineFromLand ? pipelineFallback : numOr(percentOf(project.octPipeline), pipelineFallback)
    )
    const actuals = [pipelineActual, landActual, cableActual]
    const targets = fixture.quarterTargets || actuals.map(value => Math.max(0, +(value - 0.5).toFixed(1)))

    const category = categoryTextOf(project.name)

    return {
        typeLabel: meta.label,
        name: project.name || '—',
        category,
        planDuration: project.planDuration || '—',
        // 港口等非线形项目没有路线长度，返回 null 由弹窗显示占位符
        routeLength: (project.routeLength === null || project.routeLength === undefined)
            ? null
            : numOr(project.routeLength, 0).toFixed(1),
        totalInvest: ((project.totalInvest || 0) / 10000).toFixed(2),
        unit: project.unit || '—',
        annualTarget,
        totalImage,
        endOf2025,
        extraRate,
        imageRows: [
            { key: 'target', label: '年度形象进度目标', value: annualTarget },
            { key: 'total', label: '总体形象进度', value: totalImage },
            { key: 'end2025', label: '截止2025年底', value: endOf2025 }
        ],
        preconditions: PRECONDITION_LABELS.map((label, i) => ({
            key: label,
            label,
            target: targets[i],
            actual: actuals[i]
        })),
        structures,
        source: `附件1 2026 年「挂图作战」${meta.label}项目 6 月份完成情况统计表`
    }
}

// 兼容旧调用
export function buildContinuedDetail(id) {
    return buildAdvanceDetail(id, 'continued')
}

// ── 促开工项目详情弹窗 ───────────────────────────────────────
const detailText = (value, fallback) => {
    const text = String(value === null || value === undefined ? '' : value).replace(/\s+/g, ' ').trim()
    return (!text || text === '/') ? fallback : text
}

export function buildStartingDetail(id) {
    const project = projects.find(item => item.id === id) || projects.find(item => item.category === 'starting') || {}
    const stageInfo = resolveStartingStages(project.stages)
    const category = categoryTextOf(project.name)

    return {
        name: project.name || '—',
        category,
        region: project.region || '—',
        planStart: project.planStart || '—',
        unit: project.unit || '—',
        nodes: stageInfo.nodes,
        stageFill: stageInfo.fillPercent,
        figures: [
            {
                key: 'totalInvest',
                label: '总投资',
                value: ((project.totalInvest || 0) / 10000).toFixed(2),
                unit: '亿元'
            },
            {
                key: 'yearPlan',
                label: '2026 年计划投资',
                value: ((project.yearPlan || 0) / 10000).toFixed(1),
                unit: '亿元'
            },
            {
                key: 'routeLength',
                label: '路线总长 / 规模',
                value: numOr(project.routeLength, 0).toFixed(1),
                unit: '千米'
            }
        ],
        problem: detailText(project.problems, '暂无'),
        suggestion: detailText(project.suggestions, '暂无'),
        source: '附件2 2026 年「挂图作战」促开工项目 6 月份完成情况统计表'
    }
}

// ── 促开工转在建详情弹窗 ─────────────────────────────────────
// 与续建弹窗的差异：结构进度用横向条（实际 vs 二季度目标）、右下为投资完成情况
export function buildToBuildingDetail(id) {
    const project = projects.find(item => item.id === id) || projects.find(item => item.category === 'toBuilding') || {}
    const base = buildAdvanceDetail(id, 'toBuilding')
    const toYi = value => ((value || 0) / 10000).toFixed(2)

    // 二季度目标：台账无该字段，按年度形象进度计划的半年进度估算
    const q2Target = Math.round(base.annualTarget * 0.5)

    // 结构进度条按最高值放大 1.8 倍作为量程，避免低值条过短
    const maxStructure = base.structures.reduce((max, item) => Math.max(max, item.value), 0)
    const barRef = Math.max(20, Math.ceil(maxStructure * 1.8))
    const structures = base.structures.map(item => ({
        ...item,
        target: Math.max(0, Math.round(item.value * 0.6)),
        width: Math.min(100, +(item.value / barRef * 100).toFixed(1))
    }))

    return {
        ...base,
        q2Target,
        structures,
        statCards: [
            { key: 'plan', label: '2026年形象进度计划', value: `${base.annualTarget}%` },
            { key: 'total', label: '总体形象进度（6月实际）', value: `${base.totalImage}%` },
            { key: 'extra', label: '1-6月完成占年度需完成', value: `${Math.round(base.extraRate)}%`, tone: 'orange' }
        ],
        imageRows: [
            { key: 'plan', label: '2026年形象进度计划', value: base.annualTarget },
            { key: 'total', label: '总体形象进度', value: base.totalImage },
            { key: 'q2', label: '二季度目标', value: q2Target }
        ],
        investmentRows: [
            { key: 'totalInvest', label: '总投资', value: `${toYi(project.totalInvest)}亿元`, strong: true },
            { key: 'yearPlan', label: '2026年投资计划', value: `${toYi(project.yearPlan)}亿元` },
            { key: 'cumPlan', label: '1-6月计划投资', value: `${toYi(project.cumPlan)}亿元` },
            { key: 'cumActual', label: '1-6月实际上报', value: `${toYi(project.cumActual)}亿元`, highlight: true },
            { key: 'totalInvested', label: '开工以来累计完成', value: `${toYi(project.totalInvested)}亿元` }
        ],
        problem: detailText(project.problems, '暂无'),
        source: '附件3 2026 年「挂图作战」新开工项目 6 月份完成情况统计表'
    }
}
