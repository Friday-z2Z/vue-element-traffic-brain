import {
    getIndustryEnterprises,
    getIndustryEnterpriseDetail,
    getIndustryIndicators,
    getIndustryOverview,
    getIndustryPanels,
    getIndustrySubjects,
    getIndustrySubjectDetail
} from '@/api/screen/industry'
import countIcon from '@/assets/page-four/core-icon-count.png'
import incomeIcon from '@/assets/page-four/core-icon-income.png'
import staffIcon from '@/assets/page-four/core-icon-staff.png'
import addedIcon from '@/assets/page-four/core-icon-added.png'
import profitIcon from '@/assets/page-four/core-icon-profit.png'
import rateIcon from '@/assets/page-four/core-icon-rate.png'
import outputIcon from '@/assets/page-four/finance-output.png'
import assetsIcon from '@/assets/page-four/finance-assets.png'
import financeIncomeIcon from '@/assets/page-four/finance-income.png'
import financeAddedIcon from '@/assets/page-four/finance-added.png'
import financeProfitIcon from '@/assets/page-four/finance-profit.png'
import taxIcon from '@/assets/page-four/finance-tax.png'
import efficiencyStaffIcon from '@/assets/page-four/efficiency-staff.png'
import rewardIcon from '@/assets/page-four/efficiency-reward.png'
import salaryIcon from '@/assets/page-four/efficiency-salary.png'

const PAGE_SIZE = 100
const SCENE = 'industry'

const INDUSTRY_API_PAUSED = false

// 页面上的邮政是 postal，图表目录的 pageCode 是 post。
export function toPageCode(transport) {
    if (!transport || transport === 'overview') return 'overview'
    if (transport === 'postal') return 'post'
    return transport
}

export function emptyBundle() {
    return {
        pageCode: 'overview',
        year: null,
        overview: null,
        panels: [],
        indicators: {},
        enterprises: [],
        subjects: []
    }
}

function cleanParams(params) {
    const result = {}
    Object.keys(params || {}).forEach(key => {
        const value = params[key]
        if (value !== undefined && value !== null && value !== '') result[key] = value
    })
    return result
}

async function fetchPaged(request, params) {
    const rows = []
    let page = 1
    let total = 0
    do {
        const res = await request(cleanParams({ ...params, page, pageSize: PAGE_SIZE }))
        const data = (res && res.data) || {}
        const list = Array.isArray(data.list) ? data.list : []
        total = Number(data.total || 0)
        rows.push(...list)
        if (!list.length) break
        page += 1
    } while (rows.length < total && page <= 8)
    return rows
}

async function mapPool(items, limit, worker) {
    const result = new Array(items.length)
    let cursor = 0
    const run = async() => {
        while (cursor < items.length) {
            const index = cursor
            cursor += 1
            result[index] = await worker(items[index], index)
        }
    }
    const size = Math.min(limit, items.length)
    await Promise.all(Array.from({ length: size }, run))
    return result
}

function industryParams(pageCode, year) {
    return cleanParams({
        year,
        industryCode: pageCode === 'overview' ? undefined : pageCode
    })
}

export function loadEnterprises(pageCode, year) {
    if (INDUSTRY_API_PAUSED) return Promise.resolve([])
    return fetchPaged(getIndustryEnterprises, industryParams(pageCode, year)).catch(() => [])
}

export function loadEnterpriseDetail(id, params) {
    if (INDUSTRY_API_PAUSED) return Promise.resolve(null)
    return getIndustryEnterpriseDetail(id, cleanParams(params))
}

export function loadSubjects(pageCode, year) {
    if (INDUSTRY_API_PAUSED) return Promise.resolve([])
    return fetchPaged(getIndustrySubjects, industryParams(pageCode, year)).catch(() => [])
}

export function loadSubjectDetail(id, params) {
    if (INDUSTRY_API_PAUSED) return Promise.resolve(null)
    return getIndustrySubjectDetail(id, cleanParams(params))
}

export async function loadIndustryPage(pageCode, year) {
    if (INDUSTRY_API_PAUSED) return emptyBundle()
    const base = industryParams(pageCode, year)
    const [overviewRes, panelRes, enterprises, subjects] = await Promise.all([
        getIndustryOverview(base).catch(() => null),
        getIndustryPanels(cleanParams({ scene: SCENE, pageCode })).catch(() => null),
        loadEnterprises(pageCode, year),
        loadSubjects(pageCode, year)
    ])
    const panels = Array.isArray(panelRes && panelRes.data) ? panelRes.data : []
    const indicatorPairs = await mapPool(panels, 4, async panel => {
        const panelCode = panel && panel.panelCode
        if (!panelCode) return [panelCode, []]
        const rows = await fetchPaged(getIndustryIndicators, {
            scene: SCENE,
            panelCode,
            year
        }).catch(() => [])
        return [panelCode, rows]
    })
    const indicators = {}
    indicatorPairs.forEach(pair => {
        if (pair && pair[0]) indicators[pair[0]] = pair[1] || []
    })
    return {
        pageCode,
        year,
        overview: (overviewRes && overviewRes.data) || null,
        panels,
        indicators,
        enterprises,
        subjects
    }
}

function textOf(panel) {
    return `${(panel && panel.title) || ''}${(panel && panel.sourceAnchor) || ''}`.replace(/\s/g, '')
}

export function rowsForPanel(bundle, panelCode) {
    if (!bundle || !panelCode) return []
    const list = bundle.indicators && bundle.indicators[panelCode]
    return Array.isArray(list) ? list.slice() : []
}

export function rowsForTitle(bundle, title) {
    const key = String(title || '').replace(/\s/g, '')
    if (!bundle || !key) return []
    const rows = []
    ;(bundle.panels || []).forEach(panel => {
        const text = textOf(panel)
        if (text.length < 4 || key.length < 4) return
        if (text.indexOf(key) === -1 && key.indexOf(text) === -1) return
        const list = bundle.indicators[panel.panelCode] || []
        list.forEach(row => rows.push(row))
    })
    return rows
}

function numberOrNull(value) {
    if (value === null || value === undefined || value === '') return null
    const num = Number(value)
    return Number.isNaN(num) ? null : num
}

function countText(value) {
    const num = numberOrNull(value)
    if (num === null) return '—'
    return num.toLocaleString('zh-CN', { maximumFractionDigits: 0 })
}

// 总览金额字段单位是 CNY，卡片按万元展示。
function moneyText(value) {
    const num = numberOrNull(value)
    if (num === null) return '—'
    return (num / 10000).toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

function changeOf(value) {
    const num = numberOrNull(value)
    if (num === null) return { change: '—', tone: 'flat', yoy: null }
    return {
        change: `${num > 0 ? '+' : ''}${num.toFixed(1)}%`,
        tone: num < 0 ? 'down' : 'up',
        yoy: num
    }
}

function rateText(numerator, denominator) {
    const num = numberOrNull(numerator)
    const den = numberOrNull(denominator)
    if (num === null || den === null || den === 0) return null
    return num / den * 100
}

export function buildCoreMetrics(overview) {
    if (!overview || overview.dataState === 'NO_DATA') return []
    const summary = overview.overview || {}
    const yearOnYear = overview.yearOnYear || {}
    const hasValue = ['total', 'employeeCount', 'addedValue', 'revenue', 'profit'].some(key => numberOrNull(summary[key]) !== null)
    if (!hasValue) return []
    const profitRate = rateText(summary.profit, summary.revenue)
    const cards = [
        { key: 'count', icon: countIcon, label: '企业数', value: countText(summary.total), unit: '家', raw: numberOrNull(summary.total), ...changeOf(yearOnYear.total) },
        { key: 'staff', icon: staffIcon, label: '从业人员', value: countText(summary.employeeCount), unit: '人', raw: numberOrNull(summary.employeeCount), ...changeOf(yearOnYear.employeeCount) },
        { key: 'added', icon: addedIcon, label: '增加值', value: moneyText(summary.addedValue), unit: '万元', raw: numberOrNull(summary.addedValue), ...changeOf(yearOnYear.addedValue) },
        { key: 'income', icon: incomeIcon, label: '营业收入', value: moneyText(summary.revenue), unit: '万元', raw: numberOrNull(summary.revenue), ...changeOf(yearOnYear.revenue) },
        { key: 'profit', icon: profitIcon, label: '营业利润', value: moneyText(summary.profit), unit: '万元', raw: numberOrNull(summary.profit), ...changeOf(yearOnYear.profit) },
        { key: 'rate', icon: rateIcon, label: '营业利润率', value: profitRate === null ? '—' : profitRate.toFixed(2), unit: '%', raw: profitRate, ...changeOf(yearOnYear.profitRate) }
    ]
    return cards
}

function sumField(items, field) {
    let seen = false
    let total = 0
    items.forEach(item => {
        const num = numberOrNull(item[field])
        if (num === null) return
        seen = true
        total += num
    })
    return seen ? total : null
}

const DISTRICT_FIELDS = {
    count: { mode: 'count' },
    staff: { field: 'employeeCount' },
    added: { field: 'addedValue', money: true },
    income: { field: 'revenue', money: true },
    profit: { field: 'profit', money: true },
    assets: { field: 'totalAssets', money: true },
    tax: { field: 'tax', money: true },
    rate: { mode: 'ratio', numerator: 'profit', denominator: 'revenue' },
    debt: { mode: 'ratio', numerator: 'liabilities', denominator: 'totalAssets' }
}

export function districtRowsFor(metric, enterprises) {
    const spec = DISTRICT_FIELDS[metric && metric.key]
    if (!spec) return []
    const groups = {}
    ;(enterprises || []).forEach(item => {
        const name = item.regionName || '未知'
        if (!groups[name]) groups[name] = []
        groups[name].push(item)
    })
    return Object.keys(groups).map(name => {
        const items = groups[name]
        let value = null
        if (spec.mode === 'count') value = items.length
        else if (spec.mode === 'ratio') {
            value = rateText(sumField(items, spec.numerator), sumField(items, spec.denominator))
        } else {
            value = sumField(items, spec.field)
            if (value !== null && spec.money) value = value / 10000
        }
        return { name, value, yoy: null }
    }).filter(row => row.value !== null)
}

function moneyCard(key, label, value, icon) {
    return { key, label, value: moneyText(value), unit: '万元', icon }
}

function rateCard(key, label, value) {
    return {
        key,
        label,
        progress: value === null ? 0 : Math.max(0, Math.min(100, value)),
        value: value === null ? null : value,
        suffix: '%',
        unit: ''
    }
}

function indicatorYear(row) {
    const label = String((row && row.periodLabel) || '')
    if (!/^\d{4}$/.test(label)) return ''
    if (row.timeGrain && row.timeGrain !== 'year') return ''
    return label
}

export function buildEconomy(bundle) {
    const summary = (bundle && bundle.overview && bundle.overview.overview) || {}
    const chartRows = rowsForTitle(bundle, '企业经济分析').concat(rowsForTitle(bundle, '经济运行指标'))
    const yearRows = chartRows.filter(row => indicatorYear(row))
    const countRows = yearRows.filter(row => /企业/.test(row.metricName || ''))
    const source = countRows.length ? countRows : yearRows
    const names = []
    source.forEach(row => {
        const year = indicatorYear(row)
        if (year && names.indexOf(year) === -1) names.push(year)
    })
    names.sort()
    const profitRate = rateText(summary.profit, summary.revenue)
    const debtRate = rateText(summary.liabilities, summary.totalAssets)
    return {
        total: {
            value: countText(summary.total),
            unit: '家',
            label: '企业数'
        },
        chart: {
            names,
            max: 0,
            series: names.length ? [{
                name: '企业数',
                color: '#2F6BFF',
                topColor: '#2F6BFF',
                data: names.map(name => {
                    const hit = source.find(row => indicatorYear(row) === name)
                    return hit ? numberOrNull(hit.value) : null
                })
            }] : []
        },
        finance: [
            moneyCard('output', '总产出', null, outputIcon),
            moneyCard('assets', '资产总计', summary.totalAssets, assetsIcon),
            moneyCard('income', '营业收入', summary.revenue, financeIncomeIcon),
            moneyCard('added', '增加值', summary.addedValue, financeAddedIcon),
            moneyCard('profit', '营业利润', summary.profit, financeProfitIcon),
            moneyCard('tax', '实缴税金', summary.tax, taxIcon)
        ],
        operation: [
            rateCard('rate', '营业利润率', profitRate),
            rateCard('debt', '企业负债率', debtRate),
            { key: 'turnover', label: '总资产周转天数', progress: 0, value: null, suffix: '', unit: '天' }
        ],
        efficiency: [
            { key: 'staff', label: '从业人员', value: countText(summary.employeeCount), unit: '人', icon: efficiencyStaffIcon },
            { key: 'reward', label: '劳动报酬', value: '—', unit: '万元', icon: rewardIcon },
            { key: 'salary', label: '人均月薪', value: '—', unit: '元', icon: salaryIcon }
        ]
    }
}
