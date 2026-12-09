import { LIGHT_LABEL } from './data/battleData'
import { shortRegionName } from './optionStore'

const CATEGORY_LABELS = {
    continued: '续建',
    starting: '促开工',
    toBuilding: '促开工转在建'
}
const STATUS_LABELS = {
    CONSTRUCTION: '在建',
    PLANNED: '规划计划',
    COMPLETED: '已完工'
}
const IMPORTANCE_LABELS = {
    province: '省级重点',
    city: '市级重点'
}
const INDUSTRY_LABELS = {
    road: '公路',
    port: '港口',
    rail: '铁路',
    air: '航空',
    urbanTransit: '轨道交通',
    urbanBus: '城市公交',
    postal: '邮政',
    lowAltitude: '低空'
}

export const nullableNumber = value => {
    if (value === null || value === undefined || value === '') return null
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
}
const text = (value, fallback = '—') => value === null || value === undefined || value === '' ? fallback : String(value)
const date = value => value ? String(value).slice(0, 10) : ''
const percent = value => nullableNumber(value) === null ? '—' : `${nullableNumber(value)}%`
const wanFromCny = value => nullableNumber(value) === null ? null : nullableNumber(value) / 10000

// /v1/link/projects 金额均为 CNY；现有页面统一使用万元，展示为亿元时再除 10000。
export function adaptProject(item, index = 0, organizationMap = {}) {
    const category = item.category || 'continued'
    const status = STATUS_LABELS[item.status] || CATEGORY_LABELS[category] || text(item.status)
    const isLagging = item.light === 'red'
    const currentProgress = nullableNumber(item.physicalProgress)
    const totalInvest = wanFromCny(item.totalInvestment)
    const totalInvested = wanFromCny(item.totalInvested)
    const region = shortRegionName(text(item.regionName, '其他')) || '其他'
    const importance = IMPORTANCE_LABELS[item.importance] || '一般'
    const tagSource = Array.isArray(item.tags)
        ? item.tags
        : (item.tags && Array.isArray(item.tags.list) ? item.tags.list.map(tag => tag.name || tag.tag) : String(item.tags || '').split(/[,，]/))
    const tags = [...new Set([...tagSource.filter(Boolean), CATEGORY_LABELS[category], IMPORTANCE_LABELS[item.importance], isLagging ? '滞后' : ''].filter(Boolean))]
    const plannedStart = date(item.plannedStart)
    const plannedFinish = date(item.plannedFinish)
    const color = isLagging ? '#7BA8D4' : item.status === 'PLANNED' ? '#A7CBFF' : category === 'starting' ? '#F89533' : '#2C87FF'
    const cumulativePlanRate = nullableNumber(item.cumulativePlanCompletionRate)

    return {
        ...item,
        id: item.id,
        category,
        seq: String(index + 1),
        name: text(item.name, ''),
        region,
        planDuration: plannedStart && plannedFinish ? `${plannedStart} 至 ${plannedFinish}` : '—',
        routeLength: nullableNumber(item.routeLength),
        totalInvest,
        remainingInvest: totalInvest === null || totalInvested === null ? null : Math.max(totalInvest - totalInvested, 0),
        yearPlan: wanFromCny(item.annualPlan),
        fundsReceived: wanFromCny(item.fundsReceived),
        monthPlan: wanFromCny(item.monthPlan),
        monthActual: wanFromCny(item.monthActual),
        cumPlan: wanFromCny(item.cumulativePlan),
        cumActual: wanFromCny(item.cumulativeActual),
        cumRate: cumulativePlanRate === null ? null : cumulativePlanRate / 100,
        totalInvested,
        baselineProgress: nullableNumber(item.baselineProgress),
        targetProgress: nullableNumber(item.targetProgress),
        physicalProgress: currentProgress,
        imageProgress2026: percent(item.physicalProgress),
        q4Target: percent(item.targetProgress),
        octImageProgress: percent(item.physicalProgress),
        octPipeline: '',
        octLand: '',
        octCable: '',
        unit: text(organizationMap[item.ownerOrgId] || item.ownerOrgName || item.ownerOrgId),
        light: item.light || 'green',
        lightLabel: LIGHT_LABEL[item.light] || '—',
        problems: text(item.problem, ''),
        suggestions: text(item.suggestion, ''),
        code: text(item.recordCode || item.code, item.id),
        cat: isLagging && status === '在建' ? '在建（滞后）' : status,
        imp: importance,
        rate: currentProgress,
        color,
        lng: nullableNumber(item.longitude),
        lat: nullableNumber(item.latitude),
        tags,
        ptype: INDUSTRY_LABELS[item.industryCode] || text(item.industryCode),
        invest: totalInvest === null ? '—' : `${totalInvest.toLocaleString('zh-CN', { maximumFractionDigits: 2 })} 万元`,
        area: text(item.regionName),
        place: text(item.regionName),
        start: plannedStart.slice(0, 7) || '—',
        end: plannedFinish.slice(0, 7) || '—',
        desc: text(item.description)
    }
}

export { CATEGORY_LABELS, STATUS_LABELS, IMPORTANCE_LABELS, INDUSTRY_LABELS }
