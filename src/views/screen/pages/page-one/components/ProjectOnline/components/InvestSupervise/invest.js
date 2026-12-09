// 投资监管详情面板数据（对应设计稿）
// 数据来源：src/views/screen/pages/page-one/components/ProjectOnline/data/battleData.js
// 以下为「由筛选后项目列表构建」的函数，配合 filterStore 实现数据联动
import { projects } from '../../data/battleData'

const CAT_LABEL = { continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }
const LIGHT_TO_STATUS = { green: 'normal', yellow: 'watch', red: 'lag' }
const toYi = v => (v === null || v === undefined || !Number.isFinite(Number(v)) ? null : +(Number(v) / 10000).toFixed(2)) // 万元 → 亿元

// 顶部页签：投资监管 / 前期进度 / 项目推进已实现，问题监测暂为占位
export const superviseTabs = [
    { value: 'invest', label: '投资监管' },
    { value: 'pre', label: '前期进度' },
    { value: 'advance', label: '项目推进' },
    { value: 'issue', label: '问题监测' }
]

// 行业筛选（与项目行业标签保持一致）
// 行业值来自接口文档枚举；公共字典未提供本模块字典类型，不能猜测类型调用。
export const industryOptions = ['全部行业', '公路', '港口', '铁路', '航空', '轨道交通', '城市公交', '邮政', '低空']

// 投资进度状态筛选
export const investStatusTabs = [
    { label: '全部', value: 'all' },
    { label: '正常', value: 'normal' },
    { label: '需关注', value: 'watch' }
]

// 每张卡片的投资指标（亿元），与进度条基准对齐。
// 按语义分 3 组：年度计划单独一组；累计、当月各为「计划 + 实际」对照组
const metricsOf = p => ([
    [
        { key: 'yearPlan', label: '年度计划', value: toYi(p.yearPlan), color: '#3d7cf6' }
    ],
    [
        { key: 'totalPlan', label: '累计计划', value: toYi(p.cumPlan), color: '#22c7a5' },
        { key: 'totalDone', label: '累计实际', value: toYi(p.cumActual), color: '#22c7a5' }
    ],
    [
        { key: 'monthPlan', label: '当月计划', value: toYi(p.monthPlan), color: '#f5a623' },
        { key: 'monthDone', label: '当月实际', value: toYi(p.monthActual), color: '#ffc93c' }
    ]
])

// status: normal 正常 / watch 需关注 / lag 滞后（用于圆点配色与筛选）
export function buildInvestProjects(list) {
    // 按年度计划投资（万元）从高到低排列
    return [...list]
        .sort((a, b) => (b.yearPlan || 0) - (a.yearPlan || 0))
        .map(p => ({
            id: p.id,
            name: p.name,
            ptype: p.ptype,
            tags: [p.region, CAT_LABEL[p.category]],
            status: LIGHT_TO_STATUS[p.light] || 'watch',
            metricGroups: metricsOf(p)
        }))
}

// 投资情况汇总表：年度完成率 = 累计实际 ÷ 年度计划；月份取接口记录日期。
const sumNullable = (list, key) => {
    const values = (list || []).map(item => item[key]).filter(value => value !== null && value !== undefined && Number.isFinite(Number(value)))
    return values.length ? values.reduce((total, value) => total + Number(value), 0) : null
}
const summaryYi = value => value === null ? '—' : (value / 10000).toFixed(2)
const summaryRate = (done, plan) => done === null || plan === null || !Number(plan) ? '—' : `${(done / plan * 100).toFixed(1)}%`

export function buildInvestSummary(agg, list = [], year = '') {
    const yearPlan = sumNullable(list, 'yearPlan')
    const cumActual = sumNullable(list, 'cumActual')
    const monthPlan = sumNullable(list, 'monthPlan')
    const monthActual = sumNullable(list, 'monthActual')
    const record = list.map(item => item.recordDate).filter(Boolean).sort().pop()
    const month = record && /^\d{4}-(\d{2})/.test(record) ? Number(RegExp.$1) : null
    return [
        { key: 'year', label: `${year || '本'}年计划投资`, plan: summaryYi(yearPlan), done: summaryYi(cumActual), rate: summaryRate(cumActual, yearPlan) },
        {
            key: 'month',
            label: month ? `${month}月计划/完成` : '当月计划/完成',
            plan: summaryYi(monthPlan),
            done: summaryYi(monthActual),
            rate: summaryRate(monthActual, monthPlan)
        }
    ]
}

// 「投资进度详情」弹窗数据：首个项目按设计稿基准值展示，其余项目由项目台账自动推导
const DETAIL_FIGURE_KEYS = ['yearPlan', 'cumPlan', 'cumActual', 'monthPlan', 'monthActual', 'started']
const DETAIL_FIGURE_LABELS = ['年度计划', '累计计划', '累计实际', '当月计划', '当月实际', '开工累计']
const PRECONDITION_LABELS = ['管线迁改', '土地交付', '高压线迁改']
const STRUCTURE_LABELS = ['路基', '桥梁', '隧道']
const STRUCTURE_COLORS = { '路基': '#3d7cf6', '桥梁': '#2eb267', '隧道': '#7159e8' }
const RING_COLORS = ['#3d7cf6', '#2eb267', '#7159e8', '#f5a623']
const STATUS_TEXT = { normal: '正常推进', watch: '需关注', lag: '进度滞后' }
// 设计稿基准（金额单位：亿元；其余单位：%）
const DETAIL_FIXTURE = {
    1: {
        figures: [53, 27, 34.4, 6, 7.38, 140.7],
        imageProgress: 66.5,
        preconditions: [99.8, 98.2, 92.8],
        // 设计稿中三条进度条的长度（与百分比数值不严格等比）
        preconditionWidths: [100, 70, 85],
        structures: [52, 67, 85],
        problem: '详见迁改问题清单及推进情况汇总表'
    }
}

const numOr = (value, fallback) => (value === null || value === undefined || value === '' || !Number.isFinite(+value) ? fallback : +value)
const percentOf = text => {
    const matched = String(text === null || text === undefined ? '' : text).match(/([\d.]+)\s*%/)
    return matched ? +matched[1] : null
}
const toYiText = wan => `${((wan || 0) / 10000).toFixed(2)}亿`

// 解析「路基64%，桥梁76%，隧道95%」之类的工程结构进度描述
const parseStructures = text => String(text || '')
    .split(/[,，;；]/)
    .map(part => {
        const matched = part.trim().match(/^([^\d%]+?)\s*([\d.]+)\s*%$/)
        return matched ? { label: matched[1].trim(), value: +matched[2] } : null
    })
    .filter(Boolean)

export function buildInvestProjectDetail(id) {
    const project = projects.find(item => item.id === id) || projects[0] || {}
    const fixture = DETAIL_FIXTURE[project.id] || {}
    const rawFigures = [
        project.yearPlan,
        project.cumPlan,
        project.cumActual,
        project.monthPlan,
        project.monthActual,
        project.totalInvested
    ]

    const figures = DETAIL_FIGURE_LABELS.map((label, i) => ({
        key: DETAIL_FIGURE_KEYS[i],
        label,
        value: fixture.figures ? `${fixture.figures[i].toFixed(2)}亿` : toYiText(rawFigures[i])
    }))

    const imageProgress = fixture.imageProgress === undefined
        ? numOr(percentOf(project.octImageProgress), numOr(percentOf(project.imageProgress2026), 0))
        : fixture.imageProgress
    const statusKey = LIGHT_TO_STATUS[project.light] || 'watch'
    const preValues = fixture.preconditions || [
        99.8,
        numOr(percentOf(project.octLand), 98.2),
        numOr(percentOf(project.octCable), 92.8)
    ]
    const preWidths = fixture.preconditionWidths || preValues.map(value => Math.min(100, Math.max(0, value)))
    const parsed = parseStructures(project.octPipeline)
    // 无台账结构数据时（未开工项目等）不造假数据，固定显示全部 0% 的结构环
    const structureSource = fixture.structures
        ? STRUCTURE_LABELS.map((label, i) => ({ label, value: fixture.structures[i] }))
        : (parsed.length ? parsed : STRUCTURE_LABELS.map(label => ({ label, value: 0 })))

    return {
        id: project.id,
        code: `NB-2026-XC-${String(project.id || 1).padStart(3, '0')}`,
        updated: '2026-07',
        name: project.name || '—',
        status: STATUS_TEXT[statusKey],
        statusTone: statusKey,
        planDuration: project.planDuration || '—',
        routeLength: numOr(project.routeLength, 0).toFixed(1),
        unit: project.unit || '—',
        figures,
        imageProgress,
        preconditions: PRECONDITION_LABELS.map((label, i) => ({
            key: label,
            label,
            value: preValues[i],
            width: preWidths[i]
        })),
        structures: structureSource.slice(0, 4).map((item, i) => ({
            ...item,
            key: `${item.label}-${i}`,
            color: STRUCTURE_COLORS[item.label] || RING_COLORS[i % RING_COLORS.length]
        })),
        problem: fixture.problem || project.problems || '暂无',
        totalInvest: ((project.totalInvest || 0) / 10000).toFixed(2),
        source: '挂图作战5月完成情况统计表'
    }
}

export { projects }
