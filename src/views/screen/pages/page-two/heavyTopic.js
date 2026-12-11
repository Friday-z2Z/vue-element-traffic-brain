import Vue from 'vue'
import {
    getHeavyCardDetail,
    getHeavyCardOverview,
    getHeavyOverview,
    getHeavyTableRows
} from '@/api/screen/freight'

export const HEAVY_CARDS = [
    'enterprises',
    'vehicles',
    'practitioners',
    'qualification-warnings',
    'operation-warnings',
    'disposals'
]

const emptyCards = () => HEAVY_CARDS.reduce((map, card) => {
    map[card] = null
    return map
}, {})

export const heavyState = Vue.observable({
    overview: null,
    cards: emptyCards(),
    details: {},
    rows: {}
})

const loaded = { overview: false, cards: false }
const pending = {}

function board(res) {
    if (!res || !res.data) return null
    if (res.meta && res.meta.dataState === 'NO_DATA') return null
    if (res.data.meta && res.data.meta.dataState === 'NO_DATA') return null
    return res.data
}

async function safeRequest(request, fallback = null) {
    try {
        return await request()
    } catch (e) {
        console.warn('[重载普货] 接口请求失败', e)
        return fallback
    }
}

function runOnce(key, loader) {
    if (loaded[key]) return Promise.resolve()
    if (pending[key]) return pending[key]
    pending[key] = loader().then(() => {
        loaded[key] = true
        delete pending[key]
    }).catch(e => {
        delete pending[key]
        throw e
    })
    return pending[key]
}

export function loadHeavyOverview(force = false) {
    if (force) loaded.overview = false
    return runOnce('overview', async () => {
        const data = board(await safeRequest(() => getHeavyOverview()))
        heavyState.overview = data
    })
}

export function loadHeavyCards(force = false) {
    if (force) loaded.cards = false
    return runOnce('cards', async () => {
        const results = await Promise.all(HEAVY_CARDS.map(card => safeRequest(() => getHeavyCardOverview(card))))
        HEAVY_CARDS.forEach((card, index) => {
            heavyState.cards[card] = board(results[index])
        })
    })
}

export function loadHeavyTopic(force = false) {
    return Promise.all([loadHeavyOverview(force), loadHeavyCards(force)])
}

export async function loadHeavyDetail(card, section = 'main') {
    const key = `${card}:${section}`
    if (heavyState.details[key]) return heavyState.details[key]
    const data = board(await safeRequest(() => getHeavyCardDetail(card, { section })))
    heavyState.details[key] = data
    return data
}

export async function loadHeavyRows(card, table, params = {}) {
    const data = board(await safeRequest(() => getHeavyTableRows(card, table, { page: 1, pageSize: 100, ...params })))
    const list = data && Array.isArray(data.list) ? data.list : []
    return list.map(row => ({ ...row, cells: Array.isArray(row.cells) ? row.cells : [] }))
}

export function kvValue(payload, keywords, fallback = '—') {
    const keys = keywords.map(key => String(key))
    const items = payload && (Array.isArray(payload.kv) ? payload.kv : payload.metrics)
    const item = (Array.isArray(items) ? items : []).find(row =>
        keys.some(key => String(row.label || '').indexOf(key) >= 0)
    )
    if (!item) return fallback
    return item.value === undefined || item.value === null || item.value === '' ? fallback : item.value
}

export function chartsOf(payload) {
    if (!payload) return []
    if (Array.isArray(payload.charts)) return payload.charts
    return payload.chart ? [payload.chart] : []
}

export function chartOf(payload, keywords, index = 0) {
    const charts = chartsOf(payload)
    const found = charts.find(chart => {
        const title = String(chart.title || chart.name || '')
        return keywords.some(keyword => title.indexOf(keyword) >= 0)
    })
    return found || charts[index] || null
}

export function chartAxes(chart) {
    if (!chart) return { labels: [], values: [] }
    const labels = chart.x || chart.labels || []
    const series = Array.isArray(chart.series) ? chart.series : []
    const values = series.length && Array.isArray(series[0].data)
        ? series[0].data
        : Array.isArray(chart.data) ? chart.data : []
    return { labels, values }
}

const PIE_COLORS = ['#2D7CFF', '#8DB8F5', '#22C4A3', '#7C5CFF', '#4B93F5', '#1F5FD0', '#B7A7F8', '#FF8A3D']

export function pieData(chart) {
    if (!chart) return []
    const raw = Array.isArray(chart.data)
        ? chart.data
        : (Array.isArray(chart.series) && chart.series[0] && Array.isArray(chart.series[0].data)
            ? chart.series[0].data
            : [])
    const total = raw.reduce((sum, item) => sum + (Number(item.value) || 0), 0) || 1
    return raw.map((item, index) => {
        const value = Number(item.value) || 0
        const percent = item.percent !== undefined ? String(item.percent).replace('%', '') : ((value / total) * 100).toFixed(1)
        return {
            name: item.name || '—',
            value,
            ratioValue: Number((Number(percent) * 10).toFixed(0)),
            percent,
            color: item.color || PIE_COLORS[index % PIE_COLORS.length]
        }
    })
}

const FIELD_INDEX = {
    enterprises: ['name', 'district', 'vehicles', 'monthly', 'status'],
    vehicles: ['plate', 'company', 'cargo', 'tons', 'energy', 'region', 'age', 'status'],
    practitioners: ['name', 'company', 'certificate', 'age', 'hazardous'],
    'qualification-warnings': ['code', 'plate', 'company', 'type', 'time', 'status'],
    'operation-warnings': ['code', 'plate', 'company', 'type', 'time', 'status'],
    disposals: ['code', 'type', 'plate', 'owner', 'deadline', 'status']
}

export function mapHeavyRows(card, rows) {
    const fields = FIELD_INDEX[card] || []
    return (rows || []).map(row => {
        const item = { ...row }
        fields.forEach((field, index) => {
            item[field] = row.cells && row.cells[index] !== undefined ? row.cells[index] : '—'
        })
        if (card === 'enterprises') {
            item.vehicles = Number(item.vehicles) || 0
            item.monthly = Number(item.monthly) || 0
        }
        if (card === 'practitioners') item.age = Number(item.age) || 0
        return item
    })
}

export function firstTable(payload) {
    const tables = payload && Array.isArray(payload.tables) ? payload.tables : []
    return tables.length && tables[0].table ? tables[0].table : 't1'
}
