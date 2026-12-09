const DISTRICTS = ['海曙', '江北', '北仑', '镇海', '鄞州', '奉化', '余姚', '慈溪', '宁海', '象山']
const WEIGHTS = [0.105, 0.072, 0.148, 0.083, 0.162, 0.068, 0.108, 0.142, 0.060, 0.052]

export const metricYears = [2021, 2022, 2023, 2024]
export const metricSorts = [
    { key: 'value', label: '总量 ↓' },
    { key: 'fast', label: '增速 快→慢' },
    { key: 'slow', label: '增速 慢→快' },
    { key: 'name', label: '区县顺序' }
]

function hash(text) {
    let h = 2166136261
    const str = String(text)
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i)
        h = Math.imul(h, 16777619)
    }
    return ((h >>> 0) % 100000) / 100000
}

function parseNumber(value) {
    const num = parseFloat(String(value == null ? '' : value).replace(/[^\d.\-]/g, ''))
    return isNaN(num) ? 0 : num
}

function parseYoy(text) {
    if (text == null || text === '') return null
    const negative = /[-−▼]/.test(String(text))
    const num = parseNumber(text)
    if (!num) return null
    return negative ? -Math.abs(num) : Math.abs(num)
}

export function formatMetric(value, decimals) {
    const parts = Math.abs(value).toFixed(decimals == null ? 0 : decimals).split('.')
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    return (value < 0 ? '-' : '') + parts.join('.')
}

function alloc(total, weights, decimals) {
    const scale = Math.pow(10, decimals || 0)
    const target = Math.round(total * scale)
    const sum = weights.reduce((acc, item) => acc + item, 0) || 1
    const raw = weights.map(item => target * item / sum)
    const base = raw.map(item => Math.floor(item))
    const rest = target - base.reduce((acc, item) => acc + item, 0)
    const order = raw
        .map((item, index) => ({ index, fraction: item - Math.floor(item) }))
        .sort((a, b) => b.fraction - a.fraction)
    for (let i = 0; i < rest; i++) base[order[i % order.length].index]++
    return base.map(item => item / scale)
}

export function buildMetricDistricts(metric, year) {
    const unit = metric.unit || ''
    const kind = unit === '%' ? 'rate' : 'num'
    const raw = String(metric.value == null ? '' : metric.value).replace(/,/g, '')
    const value = parseNumber(raw)
    let yoy = parseYoy(metric.change)
    if (yoy == null) yoy = kind === 'num' ? 6.8 : (/天/.test(unit) ? -2.4 : 0.4)
    let decimals = Math.min(2, (raw.split('.')[1] || '').length)
    if (kind !== 'num' && decimals === 0 && Math.abs(value) < 100) decimals = 1
    const isDays = /天/.test(unit)
    const steps = 2024 - year
    const yearTotal = kind === 'num'
        ? value / Math.pow(1 + yoy / 100, steps)
        : value - yoy * steps
    const rows = []

    if (kind === 'num') {
        const concentrate = yearTotal >= 400 ? 1 : (yearTotal >= 80 ? 1.55 : 2.3)
        const weights = WEIGHTS.map(item => Math.pow(item, concentrate))
        const values = alloc(yearTotal, weights, decimals)
        const spread = Math.max(2.5, Math.abs(yoy) * 1.6)
        DISTRICTS.forEach((name, index) => {
            rows.push({
                name,
                value: values[index],
                yoy: yoy + (hash(`${metric.label}|${name}|g`) * 2 - 1) * spread
            })
        })
        const weightSum = rows.reduce((acc, item) => acc + item.value, 0) || 1
        const average = rows.reduce((acc, item) => acc + item.value * item.yoy, 0) / weightSum
        rows.forEach(item => {
            item.yoy = +(item.yoy + (yoy - average)).toFixed(1)
        })
    } else {
        const spread = isDays ? Math.max(24, Math.abs(value) * 0.17) : Math.max(0.7, Math.abs(value) * 0.2)
        DISTRICTS.forEach(name => {
            rows.push({
                name,
                value: +(yearTotal + (hash(`${metric.label}|${name}`) * 2 - 1) * spread).toFixed(decimals)
            })
        })
        const weightSum = WEIGHTS.reduce((acc, item) => acc + item, 0) || 1
        const average = rows.reduce((acc, item, index) => acc + item.value * WEIGHTS[index], 0) / weightSum
        rows.forEach(item => {
            item.value = +(item.value + (yearTotal - average)).toFixed(decimals)
        })
        const base = isDays ? -Math.abs(yoy) : yoy
        const yoySpread = Math.max(0.5, Math.abs(base) * 0.9)
        rows.forEach(item => {
            item.yoy = +(base + (hash(`${metric.label}|${item.name}|y`) * 2 - 1) * yoySpread).toFixed(1)
        })
        const yoyAverage = rows.reduce((acc, item, index) => acc + item.yoy * WEIGHTS[index], 0) / weightSum
        rows.forEach(item => {
            item.yoy = +(item.yoy + (base - yoyAverage)).toFixed(1)
        })
    }

    const total = kind === 'num'
        ? +rows.reduce((acc, item) => acc + item.value, 0).toFixed(decimals)
        : 0
    const cityAverage = kind === 'num'
        ? 0
        : +((rows.reduce((acc, item, index) => acc + item.value * WEIGHTS[index], 0) /
            (WEIGHTS.reduce((acc, item) => acc + item, 0) || 1))).toFixed(decimals)

    return { rows, decimals, kind, yoy, unit, isDays, value, total, cityAverage }
}

function sortNum(value) {
    if (value == null || Number.isNaN(Number(value))) return -Infinity
    return Number(value)
}

export function sortMetricRows(rows, sort) {
    const list = rows.slice()
    if (sort === 'fast') list.sort((a, b) => sortNum(b.yoy) - sortNum(a.yoy))
    else if (sort === 'slow') list.sort((a, b) => sortNum(a.yoy) - sortNum(b.yoy))
    else if (sort === 'name') list.sort((a, b) => DISTRICTS.indexOf(a.name) - DISTRICTS.indexOf(b.name))
    else list.sort((a, b) => sortNum(b.value) - sortNum(a.value))
    return list
}
