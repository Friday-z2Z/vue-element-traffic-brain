const PIE_COLORS = ['#2f7cf3', '#12b886', '#f5a623', '#8b5cf6', '#f04867', '#38bdf8', '#94a3b8', '#6366f1', '#f59e0b']

function numberOrNull(value) {
    if (value === null || value === undefined || value === '') return null
    const num = Number(String(value).replace(/,/g, ''))
    return Number.isNaN(num) ? null : num
}

function formatCount(value) {
    const num = numberOrNull(value)
    if (num === null) return '—'
    return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

function axisOf(row) {
    return row.dimensionName || row.subjectName || row.regionName || row.name || row.periodLabel || ''
}

function sharePercent(row, total) {
    const share = numberOrNull(row.share)
    if (share !== null) return Math.abs(share) <= 1 ? share * 100 : share
    const value = numberOrNull(row.value)
    if (value === null || !total) return null
    return value / total * 100
}

function changeText(value) {
    const num = numberOrNull(value)
    if (num === null) return '—'
    return `${num > 0 ? '+' : ''}${num.toFixed(1)}%`
}

function rowBlob(row) {
    return `${row.metricName || ''}${row.dimensionName || ''}${row.subjectName || ''}${row.name || ''}${row.periodLabel || ''}`.replace(/\s/g, '')
}

function matchRow(rows, label) {
    const key = String(label || '').replace(/\s/g, '')
    if (!key) return null
    return rows.find(row => {
        const blob = rowBlob(row)
        return blob.indexOf(key) !== -1 || key.indexOf(blob) !== -1
    }) || null
}

function valueAt(rows, category, metric) {
    const hit = rows.find(row => {
        if (axisOf(row) !== category) return false
        if (!metric) return true
        const name = row.metricName || ''
        return !name || name.indexOf(metric) !== -1 || metric.indexOf(name) !== -1
    })
    return hit ? numberOrNull(hit.value) : null
}

const KEEP_AS_IS = {
    color: 1,
    icon: 1,
    name: 1,
    label: 1,
    unit: 1,
    key: 1,
    topColor: 1,
    area: 1,
    emptyColor: 1,
    names: 1,
    title: 1,
    suffix: 1,
    tone: 1,
    max: 1,
    interval: 1,
    categories: 1,
    years: 1,
    months: 1,
    stations: 1
}

function clearedNumber(node, key, parent) {
    if (key === 'change' || key === 'trend') return '—'
    if (key === 'percent') return typeof node === 'number' ? 0 : '—'
    if (key === 'progress') return 0
    if (key === 'enterprise' || key === 'company') return '—'
    if (typeof node === 'number') return 0
    if (typeof node === 'string' && /\d/.test(node)) {
        const unit = parent && parent.unit
        if (unit === '%' || /%$/.test(node) || /pt$/.test(node)) return '—'
        return '0'
    }
    return node
}

function clearNode(node, key, parent) {
    if (node == null || typeof node === 'boolean') return node
    if (key === 'change' || key === 'trend' || key === 'percent' || key === 'progress' || key === 'enterprise' || key === 'company') {
        return clearedNumber(node, key, parent)
    }
    if (Array.isArray(node)) {
        if (KEEP_AS_IS[key]) return node.slice()
        return node.map(item => {
            if (typeof item === 'number') return 0
            if (Array.isArray(item)) {
                return item.map((part, index) => (index === item.length - 1 && typeof part === 'number' ? 0 : part))
            }
            return clearNode(item, '', null)
        })
    }
    if (typeof node === 'object') {
        const next = {}
        Object.keys(node).forEach(child => {
            if (KEEP_AS_IS[child]) {
                next[child] = node[child]
                return
            }
            next[child] = clearNode(node[child], child, node)
        })
        return next
    }
    if (typeof node === 'number' || (typeof node === 'string' && /\d/.test(node))) {
        return clearedNumber(node, key || 'value', parent)
    }
    return node
}

export function clearValues(source) {
    return clearNode(source, '', null)
}

export function liveStats(records, stats) {
    if (!Array.isArray(records)) return stats
    if (!records.length) return clearValues(stats)
    return stats.map(item => {
        const hit = matchRow(records, item.label)
        if (!hit || numberOrNull(hit.value) === null) return clearValues(item)
        const yoy = hit.yearOnYear != null ? hit.yearOnYear : hit.yoy
        return {
            ...item,
            value: formatCount(hit.value),
            change: changeText(yoy),
            trend: changeText(yoy)
        }
    })
}

export function liveChart(records, names, series) {
    const list = series || []
    if (!Array.isArray(records)) return { names, series: list }
    if (!records.length) return { names, series: clearValues(list) }
    const categories = []
    records.forEach(row => {
        const name = axisOf(row)
        if (name && categories.indexOf(name) === -1) categories.push(name)
    })
    const axis = categories.length ? categories : (names || [])
    const mapped = list.map(item => ({
        ...item,
        data: axis.map(category => valueAt(records, category, item.name))
    }))
    const filled = mapped.some(item => (item.data || []).some(value => value !== null))
    if (!filled && mapped[0]) {
        const metric = records[0].metricName || ''
        const rows = metric ? records.filter(row => row.metricName === metric) : records
        const cats = []
        rows.forEach(row => {
            const name = axisOf(row)
            if (name && cats.indexOf(name) === -1) cats.push(name)
        })
        const data = cats.map(category => valueAt(rows, category, metric))
        if (data.some(value => value !== null)) {
            mapped[0] = Object.assign({}, mapped[0], { data })
            return { names: cats, series: mapped }
        }
    }
    if (!filled) return { names, series: clearValues(list) }
    return {
        names: axis,
        series: mapped.map(item => Object.assign({}, item, {
            data: (item.data || []).map(value => (value === null ? 0 : value))
        }))
    }
}

export function typeModelFrom(rows, shellTypes) {
    if (!rows || !rows.length) return null
    const total = rows.reduce((sum, row) => {
        const num = numberOrNull(row.value)
        return num === null ? sum : sum + num
    }, 0)
    const types = rows.map((row, index) => {
        const name = axisOf(row) || '—'
        const known = (shellTypes || []).find(item => item.name === name) || shellTypes[index] || {}
        const percent = sharePercent(row, total)
        return {
            name,
            value: formatCount(row.value),
            percent: percent === null ? 0 : percent,
            color: known.color || PIE_COLORS[index % PIE_COLORS.length]
        }
    })
    return { total: total ? formatCount(total) : '—', types }
}

export function pieGroupsFrom(rows) {
    if (!rows || !rows.length) return null
    const metrics = []
    rows.forEach(row => {
        const name = row.metricName || '占比'
        if (metrics.indexOf(name) === -1) metrics.push(name)
    })
    return metrics.slice(0, 2).map(metric => {
        const list = rows.filter(row => (row.metricName || '占比') === metric)
        const total = list.reduce((sum, row) => {
            const num = numberOrNull(row.value)
            return num === null ? sum : sum + num
        }, 0)
        const label = /增加值/.test(metric) ? '增加值' : (/营收|收入/.test(metric) ? '营收' : metric.replace(/占比$/, ''))
        return {
            label,
            total: total ? formatCount(total) : '—',
            unit: (list.find(row => row.valueUnit) || {}).valueUnit || '',
            pie: list.map((row, index) => {
                const share = sharePercent(row, total)
                const value = share !== null ? share : (numberOrNull(row.value) || 0)
                return {
                    name: axisOf(row) || '—',
                    value,
                    color: PIE_COLORS[index % PIE_COLORS.length],
                    percent: share === null ? '—' : `${Number(share).toFixed(1)}%`
                }
            })
        }
    })
}

export function chartModelFrom(rows, shellNames, shellSeries) {
    if (!rows || !rows.length) return null
    const packed = liveChart(rows, shellNames, shellSeries)
    const hasNumber = (packed.series || []).some(item => (item.data || []).some(value => typeof value === 'number'))
    if (!hasNumber) return null
    return packed
}

function periodYear(row) {
    const matched = String(row.periodLabel || '').match(/^(19|20)\d{2}/)
    return matched ? matched[0] : ''
}

function isRateSeries(name) {
    return /同比|增速/.test(name || '')
}

export function yearChartFrom(rows, shellSeries) {
    if (!rows || !rows.length) return null
    const years = []
    rows.forEach(row => {
        const year = periodYear(row)
        if (year && years.indexOf(year) === -1) years.push(year)
    })
    years.sort()
    if (!years.length) return null
    const list = shellSeries || []
    const valueIndex = list.findIndex(item => !isRateSeries(item.name))
    const series = list.map((item, index) => {
        const rate = isRateSeries(item.name)
        const data = years.map(year => {
            const group = rows.filter(row => periodYear(row) === year)
            if (!group.length) return null
            if (rate) {
                const hit = group.filter(row => numberOrNull(row.yearOnYear) !== null)
                return hit.length ? numberOrNull(hit[hit.length - 1].yearOnYear) : null
            }
            const named = group.filter(row => {
                const metric = row.metricName || ''
                return metric && (metric.indexOf(item.name) !== -1 || item.name.indexOf(metric) !== -1)
            })
            const source = named.length ? named : (index === valueIndex ? group : [])
            if (!source.length) return null
            const nums = source.map(row => numberOrNull(row.value)).filter(value => value !== null)
            if (!nums.length) return null
            if (nums.length === 1) return nums[0]
            const kind = source[source.length - 1].aggregationKind
            if (kind === 'stock' || kind === 'cumulative') return nums[nums.length - 1]
            return Number(nums.reduce((sum, value) => sum + value, 0).toFixed(2))
        })
        return Object.assign({}, item, { data })
    })
    const hasNumber = series.some(item => (item.data || []).some(value => typeof value === 'number'))
    if (!hasNumber) return null
    return { names: years, series }
}

function usableText(value) {
    if (value === null || value === undefined || value === '' || value === '—') return false
    const num = Number(String(value).replace(/,/g, ''))
    if (Number.isNaN(num)) return true
    return num !== 0
}

export function presentEconomy(bundleEconomy, fallback, extra) {
    const live = bundleEconomy || {}
    const chartData = (live.chart && live.chart.series && live.chart.series[0] && live.chart.series[0].data) || []
    const hasChart = chartData.some(value => value !== null && value !== undefined)
    const hasCards = usableText(live.total && live.total.value) ||
        (live.finance || []).some(item => usableText(item.value)) ||
        (live.efficiency || []).some(item => usableText(item.value)) ||
        (live.operation || []).some(item => usableText(item.value))
    const bind = extra || {}
    const shell = fallback && fallback.data
    if (!hasChart && !hasCards) {
        if (!shell) return fallback || {}
        return Object.assign({}, bind, { data: clearValues(shell) })
    }
    const chart = hasChart ? live.chart : (shell && shell.chart ? clearValues(shell.chart) : live.chart)
    const cards = hasCards ? live : clearValues(shell || live)
    return Object.assign({}, bind, { data: Object.assign({}, cards, { chart }) })
}
