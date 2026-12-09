import { filterState } from '../../filterStore'
import { CATEGORY_LABELS, INDUSTRY_LABELS, nullableNumber } from '../../project-adapter'

const COMPONENT_LABELS = {
    roadbed: '路基',
    bridge: '桥梁',
    tunnel: '隧道',
    pavement: '路面',
    land: '土地交付',
    cable: '高压线迁改'
}
const STRUCTURE_TYPES = ['roadbed', 'bridge', 'tunnel', 'pavement']
const STRUCTURE_COLORS = ['#3d7cf6', '#2eb267', '#7159e8', '#f5a623']
const STATUS_TEXT = { green: '正常推进', yellow: '需关注', red: '进度滞后' }

const text = (value, fallback = '—') => value === null || value === undefined || value === '' ? fallback : String(value)
const date = value => value ? String(value).slice(0, 10) : ''
const moneyYi = value => {
    const number = nullableNumber(value)
    return number === null ? '—' : (number / 100000000).toFixed(2)
}
const progressValue = value => nullableNumber(value)
const ringValue = value => progressValue(value) === null ? 0 : progressValue(value)
const ringText = value => progressValue(value) === null ? '—' : `${progressValue(value)}%`

function matchedProject(raw) {
    return filterState.projects.find(item => String(item.id) === String(raw.id)) || {}
}

function base(raw) {
    const cached = matchedProject(raw)
    const plannedStart = date(raw.plannedStart)
    const plannedFinish = date(raw.plannedFinish)
    return {
        id: raw.id,
        name: text(raw.name || cached.name),
        code: text(raw.recordCode || raw.code, raw.id),
        updated: text(raw.recordDate, '—'),
        typeLabel: CATEGORY_LABELS[raw.category] || '项目',
        category: INDUSTRY_LABELS[raw.industryCode] || text(raw.industryCode),
        region: text(raw.regionName),
        planDuration: plannedStart && plannedFinish ? `${plannedStart} 至 ${plannedFinish}` : '—',
        planStart: plannedStart || '—',
        routeLength: nullableNumber(raw.routeLength),
        totalInvest: moneyYi(raw.totalInvestment),
        unit: text(raw.ownerOrgName || cached.unit || raw.ownerOrgId),
        year: raw.recordDate ? raw.recordDate.slice(0, 4) : filterState.year,
        source: `项目详情接口${raw.recordDate ? ` · 数据截止 ${raw.recordDate}` : ''}`,
        issues: []
    }
}

function componentsOf(raw) {
    const nested = raw.components && Array.isArray(raw.components.list) ? raw.components.list : []
    return [...nested, ...(Array.isArray(raw.structures) ? raw.structures : []), ...(Array.isArray(raw.preconditions) ? raw.preconditions : [])]
        .filter((item, index, list) => list.findIndex(other => String(other.id) === String(item.id)) === index)
}

function structureModels(raw) {
    return componentsOf(raw).filter(item => STRUCTURE_TYPES.includes(item.componentType)).map((item, index) => {
        const actual = progressValue(item.actualProgress)
        return {
            id: item.id,
            key: item.id || `${item.componentType}-${index}`,
            label: item.name || COMPONENT_LABELS[item.componentType] || item.componentType,
            componentType: item.componentType,
            value: ringValue(actual),
            actualValue: actual,
            valueText: ringText(actual),
            target: progressValue(item.targetProgress),
            width: Math.min(100, Math.max(0, actual || 0)),
            color: STRUCTURE_COLORS[index % STRUCTURE_COLORS.length]
        }
    })
}

function preconditionModels(raw) {
    const components = componentsOf(raw)
    const definitions = [
        { key: 'pipeline', label: '管线迁改', type: null },
        { key: 'land', label: '土地交付', type: 'land' },
        { key: 'cable', label: '高压线迁改', type: 'cable' }
    ]
    return definitions.map(definition => {
        const item = definition.type ? components.find(component => component.componentType === definition.type) : null
        const actual = item ? progressValue(item.actualProgress) : null
        return {
            key: definition.key,
            label: definition.label,
            value: actual,
            target: item ? progressValue(item.targetProgress) : null,
            actual,
            width: Math.min(100, Math.max(0, actual || 0)),
            missing: !item
        }
    })
}

function issueText(raw) {
    const issues = raw.issues && Array.isArray(raw.issues.list) ? raw.issues.list : []
    const descriptions = issues.map(item => item.description).filter(Boolean)
    return text(raw.problem || descriptions.join('；'), '暂无')
}

export function buildApiInvestDetail(raw) {
    const result = base(raw)
    const preconditions = preconditionModels(raw)
    return {
        ...result,
        status: STATUS_TEXT[raw.light] || '状态未知',
        statusTone: raw.light || 'watch',
        figures: [
            { key: 'yearPlan', label: '年度计划', value: moneyYi(raw.annualPlan) },
            { key: 'cumPlan', label: '累计计划', value: moneyYi(raw.cumulativePlan) },
            { key: 'cumActual', label: '累计实际', value: moneyYi(raw.cumulativeActual) },
            { key: 'monthPlan', label: '当月计划', value: moneyYi(raw.monthPlan) },
            { key: 'monthActual', label: '当月实际', value: moneyYi(raw.monthActual) },
            { key: 'started', label: '开工累计', value: moneyYi(raw.totalInvested) }
        ].map(item => ({ ...item, value: item.value === '—' ? '—' : `${item.value}亿` })),
        imageProgress: ringValue(raw.physicalProgress),
        imageProgressText: ringText(raw.physicalProgress),
        preconditions,
        structures: structureModels(raw),
        problem: issueText(raw)
    }
}
