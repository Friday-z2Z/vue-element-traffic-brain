import { LIGHT_LABEL } from './data/battleData'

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
const number = value => value === null || value === undefined || value === '' ? 0 : Number(value) || 0
const text = (value, fallback = '—') => value === null || value === undefined || value === '' ? fallback : String(value)
const date = value => value ? String(value).slice(0, 10) : ''
const percent = value => value === null || value === undefined || value === '' ? '—' : `${number(value)}%`

// 将 /v1/link/projects 的 CNY、状态枚举等字段转换为现有面板与地图共用结构。
export function adaptProject(item, index = 0) {
    const category = item.category || 'continued'
    const status = STATUS_LABELS[item.status] || CATEGORY_LABELS[category] || text(item.status)
    const isLagging = item.light === 'red'
    const currentProgress = number(item.currentProgress)
    const totalInvest = number(item.totalInvestment) / 10000
    const totalInvested = number(item.totalInvested) / 10000
    const region = text(item.regionName, '其他').replace('新区', '').replace(/[市区]$/, '') || '其他'
    const importance = IMPORTANCE_LABELS[item.importance] || '一般'
    const rawTags = String(item.tags || '').split(/[,，]/).filter(Boolean)
    const tags = [...new Set([...rawTags, CATEGORY_LABELS[category], IMPORTANCE_LABELS[item.importance], isLagging ? '滞后' : ''].filter(Boolean))]
    const plannedStart = date(item.plannedStart)
    const plannedFinish = date(item.plannedFinish)
    const color = isLagging ? '#F43F5E' : item.status === 'PLANNED' ? '#A7CBFF' : category === 'starting' ? '#F89533' : '#2C87FF'

    return {
        ...item,
        id: item.id,
        category,
        seq: String(index + 1),
        name: text(item.name, ''),
        region,
        planDuration: plannedStart && plannedFinish ? `${plannedStart.slice(0, 4)}-${plannedFinish.slice(0, 4)}` : '—',
        routeLength: number(item.routeLength),
        totalInvest,
        remainingInvest: Math.max(totalInvest - totalInvested, 0),
        yearPlan: number(item.annualPlan) / 10000,
        monthPlan: number(item.monthPlan) / 10000,
        monthActual: number(item.monthActual) / 10000,
        cumPlan: number(item.cumulativePlan) / 10000,
        cumActual: number(item.cumulativeActual) / 10000,
        cumRate: number(item.cumulativePlanRate) / 100,
        totalInvested,
        imageProgress2026: percent(item.currentProgress),
        q4Target: percent(item.yearTargetProgress),
        octImageProgress: percent(item.currentProgress),
        octPipeline: '—',
        octLand: '—',
        octCable: '—',
        unit: text(item.ownerOrgId),
        light: item.light || 'green',
        lightLabel: LIGHT_LABEL[item.light] || '—',
        problems: text(item.problem),
        suggestions: text(item.suggestion),
        code: text(item.recordCode, item.id),
        cat: isLagging && status === '在建' ? '在建（滞后）' : status,
        imp: importance,
        rate: currentProgress,
        color,
        lng: number(item.longitude),
        lat: number(item.latitude),
        tags,
        ptype: INDUSTRY_LABELS[item.industryCode] || text(item.industryCode),
        invest: `${totalInvest.toLocaleString('zh-CN', { maximumFractionDigits: 2 })} 万元`,
        area: text(item.regionName),
        place: text(item.regionName),
        start: plannedStart.slice(0, 7) || '—',
        end: plannedFinish.slice(0, 7) || '—',
        desc: text(item.description)
    }
}
