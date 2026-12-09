import Vue from 'vue'

const HISTORY_KEY = 'nb_gczyx_search_hist_vue'

/**
 * 搜索状态共享 store：普通模式与全屏模式各有一个 MapSearch 实例，
 * 通过 Vue.observable 读写同一份状态，两个面板的关键词/筛选/排序/
 * 绘制区域/搜索历史完全同步。
 */
export const searchStore = Vue.observable({
    keyword: '',
    committedKeyword: '',
    filters: { cat: '全部类别', stat: '全部状态', area: '全部区域' },
    sort: 'rel',
    selectedTags: [],
    panel: '',
    // 区域绘制查询：drawing 绘制中；drawPointCount 为当前顶点数；areaLnglats 为已完成区域
    drawing: false,
    drawPointCount: 0,
    areaLnglats: [],
    activeCode: null,
    hoverCode: null,
    history: [],
    remoteProjects: [],
    resultStatus: 'idle',
    resultError: '',
    resultRequestId: 0
})

export function loadHistory() {
    try {
        searchStore.history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
        if (!Array.isArray(searchStore.history)) searchStore.history = []
    } catch (e) {
        searchStore.history = []
    }
}

export function saveHistory() {
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(searchStore.history))
    } catch (e) {
        // localStorage 不可用时忽略
    }
}

export function pushHistory(query) {
    searchStore.history = [{ q: query, t: Date.now() }]
        .concat(searchStore.history.filter(item => item.q !== query))
        .slice(0, 8)
    saveHistory()
}

export function removeHistory(query) {
    searchStore.history = searchStore.history.filter(item => item.q !== query)
    saveHistory()
}

export function clearHistory() {
    searchStore.history = []
    saveHistory()
}

/** 重置全部搜索条件（含区域绘制状态；图形与端点由调用方经 mapService 清理） */
export function resetSearchState() {
    searchStore.keyword = ''
    searchStore.committedKeyword = ''
    searchStore.filters = { cat: '全部类别', stat: '全部状态', area: '全部区域' }
    searchStore.selectedTags = []
    searchStore.sort = 'rel'
    searchStore.panel = ''
    searchStore.activeCode = null
    searchStore.hoverCode = null
    searchStore.drawing = false
    searchStore.drawPointCount = 0
    searchStore.areaLnglats = []
    searchStore.remoteProjects = []
    searchStore.resultStatus = 'idle'
    searchStore.resultError = ''
    searchStore.resultRequestId += 1
}

// 模块加载时即恢复历史记录
loadHistory()
