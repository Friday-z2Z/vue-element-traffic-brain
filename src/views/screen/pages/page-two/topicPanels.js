import Vue from 'vue'
import {
    getTopicCardDetail,
    getTopicCardOverview,
    getTopicTableRow,
    getTopicTableRows,
    getTopicChildRows
} from '@/api/screen/freight-topic'

// ============================================================
// 货运车船在线专题面板配置 + 取数
// 一个专题 = 左侧 3 张卡 + 右侧 3 张卡，卡片编码与后端 topics/{topic}/cards/{card} 一致。
// 新增专题只需在 TOPIC_PANELS 里补一条配置，面板与下钻弹窗自动可用。
// ============================================================

export const TOPIC_PANELS = {
    network: {
        mapView: 'network',
        name: '网络货运',
        left: [
            { card: 'enterprises', title: '企业数据' },
            { card: 'vehicles', title: '车辆数据' },
            { card: 'drivers', title: '驾驶员' }
        ],
        right: [
            { card: 'waybills', title: '运单数据' },
            { card: 'capacity', title: '运力分析' },
            { card: 'warnings', title: '监测预警' }
        ]
    },
    ship: {
        mapView: 'ship',
        name: '货运船舶',
        left: [
            { card: 'enterprises', title: '船运企业' },
            { card: 'vessels', title: '船舶结构' },
            { card: 'practitioners', title: '从业人员' }
        ],
        right: [
            { card: 'terminals', title: '码头与船籍' },
            { card: 'capacity', title: '运力趋势' },
            { card: 'warnings', title: '监测预警' }
        ]
    }
}

const PIE_COLORS = ['#2D7CFF', '#8DB8F5', '#22C4A3', '#7C5CFF', '#4B93F5', '#1F5FD0', '#B7A7F8', '#FF8A3D']

export const topicState = Vue.observable({})

export function panelOf(topic) {
    return TOPIC_PANELS[topic] || null
}

export function cardsOf(topic, side) {
    const panel = TOPIC_PANELS[topic]
    if (!panel) return []
    return (side === 'right' ? panel.right : panel.left) || []
}

/**
 * 确保某专题的状态容器已建立。
 * 必须在组件首次渲染之前调用：先渲染后建容器时，模板读到的 undefined 不会建立依赖，
 * 之后 Vue.set 写入的卡片数据不会触发重渲染（表现为一直「暂无数据」）。
 */
export function ensureTopic(topic) {
    if (!topic) return null
    return stateOf(topic)
}

function stateOf(topic, force) {
    if (!topicState[topic] || force) {
        Vue.set(topicState, topic, { cards: {}, details: {}, rows: {}, archive: {}, loaded: {}, pending: {}, meta: {}})
    }
    return topicState[topic]
}

/** 接口信封里 dataState=NO_DATA 归一为空，不把缺失当 0。 */
export function board(res) {
    if (!res || !res.data) return null
    if (res.meta && res.meta.dataState === 'NO_DATA') return null
    if (res.data.meta && res.data.meta.dataState === 'NO_DATA') return null
    return res.data
}

async function safe(request) {
    try {
        return await request()
    } catch (e) {
        return null
    }
}

/** 专题内全部卡片总览，进入专题时并发拉取一次。 */
export async function loadTopicCards(topic, force = false) {
    const panel = TOPIC_PANELS[topic]
    if (!panel) return
    const state = stateOf(topic, force)
    if (state.loaded.cards && !force) return
    if (state.pending.cards) return state.pending.cards
    const cards = panel.left.concat(panel.right).map(item => item.card)
    state.pending.cards = Promise.all(cards.map(card => safe(() => getTopicCardOverview(topic, card))))
        .then(results => {
            const next = {}
            const meta = {}
            cards.forEach((card, index) => {
                next[card] = board(results[index])
                meta[card] = (results[index] && results[index].meta) || {}
            })
            Vue.set(state, 'cards', next)
            Vue.set(state, 'meta', meta)
            Vue.set(state.loaded, 'cards', true)
            Vue.delete(state.pending, 'cards')
        })
    return state.pending.cards
}

/** 卡片报文的数据批次时间（信封 meta.dataTime），无值返回 ''。 */
export function dataTimeOf(topic, card) {
    const state = topicState[topic]
    const meta = state && state.meta ? state.meta[card] : null
    return (meta && meta.dataTime) || ''
}

/** 卡片下钻某一段（main / s1 / s2…）。 */
export async function loadTopicDetail(topic, card, section = 'main') {
    const state = stateOf(topic)
    const key = `${card}:${section}`
    if (state.details[key] !== undefined) return state.details[key]
    const data = board(await safe(() => getTopicCardDetail(topic, card, { section })))
    Vue.set(state.details, key, data)
    return data
}

/** 一级清单分页，返回 { list, total }。 */
export async function loadTopicRows(topic, card, table, params = {}) {
    const data = board(await safe(() => getTopicTableRows(topic, card, table, { page: 1, pageSize: 20, ...params })))
    if (!data) return { list: [], total: 0 }
    const list = Array.isArray(data.list) ? data.list : (Array.isArray(data.rows) ? data.rows : [])
    return { list: list.map(row => ({ ...row, cells: Array.isArray(row.cells) ? row.cells : [] })), total: Number(data.total) || list.length }
}

/** 单条档案：cells + detail（字段、趋势图、档案子表）。 */
export async function loadTopicRow(topic, card, table, id) {
    return board(await safe(() => getTopicTableRow(topic, card, table, id)))
}

/** 档案内标签表分页。 */
export async function loadTopicChildRows(topic, card, table, id, child, params = {}) {
    const data = board(await safe(() => getTopicChildRows(topic, card, table, id, child, { page: 1, pageSize: 50, ...params })))
    if (!data) return []
    const list = Array.isArray(data.list) ? data.list : []
    return list.map(row => ({ ...row, cells: Array.isArray(row.cells) ? row.cells : [] }))
}

export function resetTopic(topic) {
    if (topic) Vue.delete(topicState, topic)
}

// ---------------- 报文取值辅助 ----------------

export function kvValue(payload, keywords, fallback = '—') {
    if (!payload) return fallback
    const items = Array.isArray(payload.metrics) ? payload.metrics
        : (Array.isArray(payload.kv) ? payload.kv : [])
    const keys = keywords.map(key => String(key))
    const hit = items.find(item => keys.some(key => String(item.label || '').indexOf(key) >= 0))
    if (!hit) return fallback
    return hit.value === undefined || hit.value === null || hit.value === '' ? fallback : hit.value
}

export function metricCards(payload) {
    const items = payload && Array.isArray(payload.metrics) ? payload.metrics : []
    return items.map(item => ({
        label: item.label || '—',
        value: item.value === undefined || item.value === null || item.value === '' ? '—' : item.value,
        unit: item.unit || ''
    }))
}

export function chartsOf(payload) {
    if (!payload) return []
    if (Array.isArray(payload.charts)) return payload.charts
    return payload.chart ? [payload.chart] : []
}

export function chartOf(payload) {
    return chartsOf(payload)[0] || null
}

export function chartAxes(chart) {
    if (!chart) return { labels: [], series: [] }
    const labels = chart.x || chart.labels || []
    const series = Array.isArray(chart.series) && chart.series.length
        ? chart.series
        : (Array.isArray(chart.data) ? [{ name: chart.title || '数值', data: chart.data.map(item => (item && item.value !== undefined ? item.value : item)) }] : [])
    return { labels, series }
}

export function pieData(chart) {
    if (!chart) return []
    const raw = Array.isArray(chart.data) ? chart.data : []
    const total = raw.reduce((sum, item) => sum + (Number(item.value) || 0), 0) || 1
    return raw.map((item, index) => {
        const value = Number(item.value) || 0
        const percent = item.percent === undefined ? ((value / total) * 100).toFixed(1) : String(item.percent).replace('%', '')
        return {
            name: item.name || '—',
            value,
            percent,
            color: item.color || PIE_COLORS[index % PIE_COLORS.length]
        }
    })
}

export function filterLabel(filter) {
    return filter && filter.label ? filter.label : ''
}

export function filterOptions(filter) {
    const options = filter && Array.isArray(filter.options) ? filter.options : []
    return options.map(item => (typeof item === 'string' ? item : (item.label !== undefined ? item.label : item.value)))
}

