<template>
    <div
        class="map-search"
        :style="{ left: leftStyle, top: topStyle }"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
    >
        <div class="map-search__card">
            <div class="map-search__bar">
                <svg class="map-search__mag" viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="7" cy="7" r="4.8" fill="none" stroke="currentColor" stroke-width="1.6" />
                    <path d="M10.6 10.6 L14.2 14.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
                <input
                    v-model="keyword"
                    type="text"
                    autocomplete="off"
                    placeholder="关键词 / 项目编码 / 标签名，回车检索"
                    @keyup.enter="runSearch"
                >
                <button type="button" class="map-search__btn map-search__btn--primary" @click="runSearch">搜索</button>
                <button
                    type="button"
                    class="map-search__icon"
                    :class="{ 'is-active': panel === 'tag' || selectedTags.length }"
                    title="个性化标签检索"
                    @click="togglePanel('tag')"
                >
                    <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1.8 1.8h4.6v4.6H1.8zM7.6 7.6h4.6v4.6H7.6z" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
                </button>
                <button
                    type="button"
                    class="map-search__icon"
                    :class="{ 'is-active': drawing }"
                    title="地图区域绘制查询"
                    @click="drawQuery"
                >
                    <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 11 L3.6 4.2 L8 2.2 L12 5.4 L10.4 11.6 Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /></svg>
                </button>
                <button
                    type="button"
                    class="map-search__icon"
                    :class="{ 'is-active': panel === 'history' }"
                    title="搜索历史记录"
                    @click="togglePanel('history')"
                >
                    <svg viewBox="0 0 14 14" aria-hidden="true">
                        <circle cx="7" cy="7" r="5.2" fill="none" stroke="currentColor" stroke-width="1.5" />
                        <path d="M7 4.2 V7.2 L9.2 8.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                    </svg>
                </button>
            </div>
            <div class="map-search__filters">
                <span class="map-search__label">筛选</span>
                <select v-model="filters.cat">
                    <option v-for="item in categoryOptions" :key="item">{{ item }}</option>
                </select>
                <select v-model="filters.stat">
                    <option v-for="item in statusOptions" :key="item">{{ item }}</option>
                </select>
                <select v-model="filters.area">
                    <option v-for="item in areaOptions" :key="item">{{ item }}</option>
                </select>
                <button type="button" class="map-search__btn map-search__btn--small" @click="reset">重置</button>
            </div>
        </div>

        <div v-if="panel === 'result'" class="map-search__panel">
            <div class="map-search__head">
                <span class="map-search__head-title" :title="resultTitle">{{ resultTitle }}</span>
                <span class="map-search__count"><b>{{ list.length }}</b> 个项目</span>
                <span class="map-search__sorts">
                    <span class="map-search__label">排序</span>
                    <button
                        v-for="item in sortOptions"
                        :key="item.key"
                        type="button"
                        class="map-search__btn map-search__btn--small"
                        :class="{ 'is-active': sort === item.key }"
                        @click="sort = item.key"
                    >{{ item.label }}</button>
                </span>
            </div>
            <div class="map-search__list">
                <div v-if="!list.length" class="map-search__empty">
                    {{ searchStore.resultStatus === 'loading' ? '正在检索…' : (areaLnglats.length >= 3 ? '绘制区域内没有项目点位' : '没有匹配的项目，换个关键词或减少标签试试') }}
                </div>
                <div
                    v-for="(row, index) in list"
                    :key="row.project.code"
                    class="map-search__row"
                    :class="{ 'is-active': hoverCode === row.project.code || activeCode === row.project.code }"
                    @mouseenter="previewHighlight(row.project)"
                    @mouseleave="clearPreview"
                    @click="select(row.project)"
                >
                    <span class="map-search__no">{{ String(index + 1).padStart(2, '0') }}</span>
                    <span class="map-search__mid">
                        <span class="map-search__name" v-html="highlightKeyword(row.project.name)" />
                        <span class="map-search__sub">
                            {{ row.project.code }} · {{ row.project.cat }} · {{ row.project.imp }} · {{ row.project.invest }}
                        </span>
                    </span>
                    <span class="map-search__rate">
                        <b>{{ sort === 'imp' ? shortImportance(row.project.imp) : formatRate(row.project.rate) }}</b>
                        <s>{{ sort === 'imp' ? '重要度' : '完成度' }}</s>
                    </span>
                </div>
            </div>
        </div>

        <div v-else-if="panel === 'tag'" class="map-search__panel">
            <div v-for="group in tagGroups" :key="group.group" class="map-search__tag-group">
                <span class="map-search__label">{{ group.group }}</span>
                <div class="map-search__chips">
                    <button
                        v-for="tag in group.tags"
                        :key="tag"
                        type="button"
                        class="map-search__chip"
                        :class="{ 'is-active': selectedTags.indexOf(tag) >= 0 }"
                        @click="toggleTag(tag)"
                    >{{ tag }}<b>{{ tagCount(tag) }}</b></button>
                </div>
            </div>
            <div class="map-search__tag-footer">
                <span>已选：{{ selectedTags.length ? selectedTags.join(' + ') : '无' }}</span>
                <button type="button" class="map-search__btn map-search__btn--small" @click="clearTags">清空标签</button>
            </div>
        </div>

        <div v-else-if="panel === 'history'" class="map-search__panel">
            <div class="map-search__head">
                <span>搜索历史 · 最近 <b>{{ history.length }}</b> 条</span>
                <button
                    v-if="history.length"
                    type="button"
                    class="map-search__btn map-search__btn--small"
                    @click="clearHistory"
                >清空</button>
            </div>
            <div class="map-search__list">
                <div v-if="!history.length" class="map-search__empty">暂无搜索历史</div>
                <div
                    v-for="item in history"
                    :key="item.q"
                    class="map-search__history"
                    :title="item.q"
                    @click="applyHistory(item.q)"
                >
                    <span class="map-search__history-time">{{ timeAgo(item.t) }}</span>
                    <span class="map-search__history-q">{{ item.q }}</span>
                    <button type="button" @click.stop="removeHistory(item.q)">删除</button>
                </div>
            </div>
        </div>

        <!-- 区域绘制辅助栏：与原型一致提供操作提示、完成和取消 -->
        <div v-if="drawing" class="map-draw-tip" :style="drawTipStyle">
            <span>单击取点，双击或点击「完成」闭合（已选 <b>{{ drawPointCount }}</b> 个顶点）</span>
            <button
                type="button"
                class="map-draw-tip__btn map-draw-tip__btn--primary"
                :disabled="drawPointCount < 3"
                :title="drawPointCount < 3 ? '至少绘制 3 个顶点' : '完成区域绘制'"
                @click="finishAreaDraw"
            >完成</button>
            <button type="button" class="map-draw-tip__btn" @click="cancelAreaDraw">取消</button>
        </div>

        <!-- 项目图例：地图左下角（样式对齐原型 mlegend） -->
        <div class="map-legend" :style="legendStyle">
            <div class="map-legend__title">项目图例</div>
            <div v-for="item in legendItems" :key="item.label" class="map-legend__item">
                <i :style="{ background: item.color }" />{{ item.label }}
            </div>
        </div>
    </div>
</template>

<script>
import mapService from '@/utils/map'
import {
    MAP_PROJECT_GROUP,
    mapState,
    CATEGORY_OPTIONS,
    STATUS_OPTIONS,
    TAG_GROUPS,
    openProjectDetail,
    hasTag as hasProjectTag
} from './mapProjects'
import {
    searchStore,
    pushHistory,
    removeHistory as removeStoreHistory,
    clearHistory as clearStoreHistory
} from './searchStore'
import { getAllProjects, getProjectTags, searchProjectsByPolygon, pageData, responseData } from '@/api/projectOnline'
import { adaptProject } from '../../project-adapter'
import { filterState } from '../../filterStore'
import { optionStore, ensureRegions, fullRegionNames } from '../../optionStore'
import { toRegionName } from '../../region-adapter'

const IMP_WEIGHT = { '省级重点': 3, '市级重点': 2, '一般': 1 }
// 普通模式与全屏模式的两个实例都监听共享绘制工具，重复提示用时间戳去重
let lastAreaWarnAt = 0
let tagsPromise = null
let cachedTagGroups = null

// 射线法判断点是否在多边形内（lng/lat 平面近似，用于区域绘制查询）
function pointInPolygon(lng, lat, polygon) {
    let inside = false
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].lng
        const yi = polygon[i].lat
        const xj = polygon[j].lng
        const yj = polygon[j].lat
        const intersect = ((yi > lat) !== (yj > lat)) &&
            (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)
        if (intersect) inside = !inside
    }
    return inside
}

// 归一化绘制结果顶点：去掉连续重复点与闭合点（末点=首点），保证得到有效顶点序列
function normalizePolygonLnglats(lnglats) {
    const points = []
    ;(lnglats || []).forEach(p => {
        const prev = points[points.length - 1]
        if (prev && Math.abs(prev.lng - p.lng) < 1e-9 && Math.abs(prev.lat - p.lat) < 1e-9) return
        points.push({ lng: p.lng, lat: p.lat })
    })
    if (points.length > 1) {
        const first = points[0]
        const last = points[points.length - 1]
        if (Math.abs(first.lng - last.lng) < 1e-9 && Math.abs(first.lat - last.lat) < 1e-9) points.pop()
    }
    return points
}

const escapeHtml = value => String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const toSize = value => typeof value === 'number' ? `${value}px` : value

export default {
    name: 'MapSearch',
    props: {
        // 全屏地图内由外层指定位置；常规模式按左右面板状态自动计算
        leftOffset: { type: [Number, String], default: null },
        topOffset: { type: [Number, String], default: 64 }
    },
    data() {
        return {
            // 仅布局类状态为实例私有；搜索业务状态全部走 searchStore
            leftPanelCollapsed: false,
            sideWidth: 500,
            isMapFullscreen: false,
            searchStore,
            categoryOptions: CATEGORY_OPTIONS,
            statusOptions: STATUS_OPTIONS,
            tagGroups: TAG_GROUPS,
            tagStatus: 'idle',
            sortOptions: [
                { key: 'rel', label: '相关度' },
                { key: 'imp', label: '重要度' },
                { key: 'rate', label: '完成度' }
            ],
            // 项目图例（颜色与 MAP_PROJECTS 撒点实际用色一致）
            legendItems: [
                { label: '在建项目', color: '#2C87FF' },
                { label: '促开工项目', color: '#F89533' },
                { label: '规划计划项目', color: '#A7CBFF' },
                { label: '未开工项目', color: '#F43F5E' },
                { label: '滞后项目', color: '#7BA8D4' }
            ]
        }
    },
    computed: {
        // 以下字段代理到共享 store：普通模式与全屏模式的搜索面板状态完全同步
        keyword: {
            get() { return searchStore.keyword },
            set(value) { searchStore.keyword = value }
        },
        committedKeyword: {
            get() { return searchStore.committedKeyword },
            set(value) { searchStore.committedKeyword = value }
        },
        filters: {
            get() { return searchStore.filters },
            set(value) { searchStore.filters = value }
        },
        sort: {
            get() { return searchStore.sort },
            set(value) { searchStore.sort = value }
        },
        selectedTags: {
            get() { return searchStore.selectedTags },
            set(value) { searchStore.selectedTags = value }
        },
        panel: {
            get() { return searchStore.panel },
            set(value) { searchStore.panel = value }
        },
        drawing: {
            get() { return searchStore.drawing },
            set(value) { searchStore.drawing = value }
        },
        drawPointCount: {
            get() { return searchStore.drawPointCount },
            set(value) { searchStore.drawPointCount = value }
        },
        areaLnglats: {
            get() { return searchStore.areaLnglats },
            set(value) { searchStore.areaLnglats = value }
        },
        activeCode: {
            get() { return searchStore.activeCode },
            set(value) { searchStore.activeCode = value }
        },
        hoverCode: {
            get() { return searchStore.hoverCode },
            set(value) { searchStore.hoverCode = value }
        },
        history: {
            get() { return searchStore.history },
            set(value) { searchStore.history = value }
        },
        leftStyle() {
            if (this.isMapFullscreen) return '16px'
            if (this.leftOffset != null) return toSize(this.leftOffset)
            const width = Number(this.sideWidth) || 500
            // 本卡是 absolute 锚在页面容器内，而容器（.view-content）有 20px 左内边距
            // （common.scss）；图例是 fixed 锚在视口。补偿 20px 使两者视口坐标一致（以图例为准）
            return (this.leftPanelCollapsed ? 36 : width + 36) + 'px'
        },
        topStyle() {
            if (this.isMapFullscreen) return '16px'
            return toSize(this.topOffset)
        },
        drawTipStyle() {
            return { top: this.isMapFullscreen ? '16px' : '64px' }
        },
        // 图例定位：与搜索卡一致跟随左侧面板——收起时贴边（56px），展开时贴面板右缘（面板宽+56）；
        // 全屏时贴地图左缘 24px。动画由 .map-legend 的 transition 实现
        legendStyle() {
            const left = this.isMapFullscreen
                ? 16
                : (this.leftPanelCollapsed ? 56 : (Number(this.sideWidth) || 500) + 56)
            return { left: `${left}px` }
        },
        areaOptions() {
            // 依赖响应式公共选项；地区树失败时 optionStore 保留明确标识的原型地区。
            return ['全部区域'].concat(optionStore.regionOptions.length ? fullRegionNames() : [])
        },
        list() {
            if (this.searchStore.resultStatus === 'loading') return []
            if (this.searchStore.resultStatus === 'api') {
                return this.sortRows(this.searchStore.remoteProjects.map(project => ({ project, score: 0 })))
            }
            // 接口失败才使用本地缓存降级；多边形同样只在空间检索失败后走射线法。
            if (this.areaLnglats.length >= 3) {
                const rows = mapState.projects
                    .filter(project => pointInPolygon(project.lng, project.lat, this.areaLnglats))
                    .map(project => ({ project, score: 0 }))
                return this.sortRows(rows)
            }
            let rows = mapState.projects.map(project => ({ project, score: 0 }))
            if (this.filters.cat !== '全部类别') {
                rows = rows.filter(row => row.project.cat.indexOf(this.filters.cat) >= 0)
            }
            if (this.filters.stat !== '全部状态') {
                const lag = this.filters.stat === '滞后'
                rows = rows.filter(row => (row.project.cat.indexOf('滞后') >= 0) === lag)
            }
            if (this.filters.area !== '全部区域') {
                rows = rows.filter(row => row.project.place.indexOf(this.filters.area) >= 0)
            }
            if (this.selectedTags.length) {
                rows = rows.filter(row => this.selectedTags.every(tag => hasProjectTag(row.project, tag)))
            }
            if (this.committedKeyword) {
                rows = rows
                    .map(row => ({ project: row.project, score: this.matchScore(row.project, this.committedKeyword) }))
                    .filter(row => row.score > 0)
            }
            return this.sortRows(rows)
        },
        resultTitle() {
            if (this.areaLnglats.length >= 3) return '区域绘制查询'
            const parts = []
            if (this.filters.cat !== '全部类别') parts.push(this.filters.cat)
            if (this.filters.stat !== '全部状态') parts.push(this.filters.stat)
            if (this.filters.area !== '全部区域') parts.push(this.filters.area)
            if (this.selectedTags.length) parts.push('标签 ' + this.selectedTags.join('+'))
            if (this.committedKeyword) parts.push(/^[A-Za-z]{2,4}-/.test(this.committedKeyword) ? '项目编码' : '关键词')
            return parts.length ? parts.join(' · ') : '全部项目'
        }
    },
    watch: {
        filters: {
            deep: true,
            handler() {
                if (this.panel === 'result' && this.areaLnglats.length < 3) this.runSearch()
            }
        },
        selectedTags: {
            deep: true,
            handler() {
                if (this.panel === 'result' && this.areaLnglats.length < 3) this.runSearch()
            }
        }
    },
    created() {
        ensureRegions()
        this.loadTags()
        this.loadHistory()
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
        }
        // 工具与端点圆圈均为 mapService 单例（全屏搜索可能仍在使用），仅解绑本实例的事件
        const tool = mapService.getPolygonTool()
        if (tool && this._toolBound) {
            if (typeof tool.close === 'function') tool.close()
            tool.removeEventListener('draw', this.onAreaDrawn)
            tool.removeEventListener('addpoint', this.onDrawAddPoint)
            tool.removeEventListener('disabled', this.onDrawDisabled)
        }
        this._toolBound = false
    },
    methods: {
        // 结果排序：相关度 / 重要度 / 完成度（区域查询与关键词查询共用）
        sortRows(rows) {
            const byImportance = (a, b) => IMP_WEIGHT[b.project.imp] - IMP_WEIGHT[a.project.imp]
            if (this.sort === 'imp') {
                rows.sort((a, b) => byImportance(a, b) || b.score - a.score || b.project.rate - a.project.rate)
            } else if (this.sort === 'rate') {
                rows.sort((a, b) => b.project.rate - a.project.rate || byImportance(a, b) || b.score - a.score)
            } else {
                rows.sort((a, b) => b.score - a.score || byImportance(a, b) || b.project.rate - a.project.rate)
            }
            return rows
        },
        onPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.sideWidth = Number.isFinite(width) ? width : 500
            this.leftPanelCollapsed = Boolean(payload.leftCollapsed)
        },
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        },
        matchScore(project, keyword) {
            const words = keyword.trim().split(/\s+/).filter(Boolean)
            if (!words.length) return 0
            let total = 0
            words.forEach(word => {
                const key = word.toLowerCase()
                let score = 0
                const name = project.name.toLowerCase()
                const nameIndex = name.indexOf(key)
                if (nameIndex === 0) score += 120
                else if (nameIndex > 0) score += Math.max(60, 100 - nameIndex * 4)
                const code = project.code.toLowerCase()
                if (code === key) score += 260
                else if (code.indexOf(key) >= 0) score += 90
                if (project.cat.indexOf(word) >= 0) score += 50
                if (project.imp.indexOf(word) >= 0) score += 45
                project.tags.forEach(tag => {
                    if (tag.indexOf(word) >= 0 || word.indexOf(tag) >= 0) score += 40
                })
                ;[project.place, project.unit, project.ptype, project.desc, project.area].forEach(field => {
                    if ((field || '').indexOf(word) >= 0) score += 30
                })
                if (!score) total = 0
                total += score
            })
            return total
        },
        highlightKeyword(name) {
            const word = this.committedKeyword.trim().split(/\s+/)[0]
            if (!word) return escapeHtml(name)
            const index = name.toLowerCase().indexOf(word.toLowerCase())
            if (index < 0) return escapeHtml(name)
            return escapeHtml(name.slice(0, index)) + '<em>' +
                escapeHtml(name.slice(index, index + word.length)) + '</em>' +
                escapeHtml(name.slice(index + word.length))
        },
        shortImportance(imp) {
            return String(imp).replace('重点', '')
        },
        tagCount(tag) {
            const group = this.tagGroups.find(item => item.counts && Object.prototype.hasOwnProperty.call(item.counts, tag))
            if (group) return group.counts[tag]
            return mapState.projects.filter(project => hasProjectTag(project, tag)).length
        },
        formatRate(value) {
            return value === null || value === undefined || !Number.isFinite(Number(value)) ? '-' : `${value}%`
        },
        searchParams() {
            const params = {
                year: Number(filterState.year) || undefined,
                keyword: this.committedKeyword || undefined,
                regionName: toRegionName(this.filters.area),
                tags: this.selectedTags.length ? this.selectedTags.join(',') : undefined
            }
            const categoryMap = { 促开工: 'starting' }
            const statusMap = { 规划计划: 'PLANNED', 在建: 'CONSTRUCTION' }
            if (this.filters.cat === '滞后') params.light = 'red'
            else if (categoryMap[this.filters.cat]) params.category = categoryMap[this.filters.cat]
            else if (statusMap[this.filters.cat]) params.status = statusMap[this.filters.cat]
            if (this.filters.stat === '滞后') params.light = 'red'
            if (this.filters.stat === '正常推进') params.light = 'green'
            return params
        },
        adaptResults(list) {
            return (list || []).map((item, index) => adaptProject(item, index, optionStore.organizationMap))
        },
        parseTagGroups(data) {
            // 最新契约：view=groups 时 data.tags[] 返回 code、label、groupName、projectCount。
            if (data && Array.isArray(data.tags)) {
                const groupMap = {}
                data.tags.forEach(tag => {
                    const label = tag.label || tag.tagLabel || tag.name || tag.tag || tag.code
                    if (!label) return
                    const groupName = tag.groupName || tag.tagGroup || '项目标签'
                    if (!groupMap[groupName]) groupMap[groupName] = { group: groupName, tags: [], counts: {}}
                    if (!groupMap[groupName].tags.includes(label)) groupMap[groupName].tags.push(label)
                    const count = Number(tag.projectCount)
                    if (Number.isFinite(count)) groupMap[groupName].counts[label] = count
                })
                return Object.keys(groupMap).map(key => groupMap[key]).filter(group => group.tags.length)
            }
            // 兼容旧缓存结构，不把其他分页数组误识别为分组。
            let source = data
            if (source && !Array.isArray(source) && Array.isArray(source.groups)) source = source.groups
            if (!Array.isArray(source)) return []
            return source.map((item, index) => {
                if (typeof item === 'string') return { group: '项目标签', tags: [item] }
                const tags = item.tags || item.list || item.items || item.options || []
                return {
                    group: item.group || item.groupName || item.name || item.label || `标签分组${index + 1}`,
                    tags: (Array.isArray(tags) ? tags : []).map(tag => typeof tag === 'string' ? tag : (tag.name || tag.tag || tag.label || tag.value)).filter(Boolean)
                }
            }).filter(group => group.tags.length)
        },
        loadTags() {
            if (cachedTagGroups) {
                this.tagGroups = cachedTagGroups
                this.tagStatus = 'api'
                return Promise.resolve(cachedTagGroups)
            }
            if (tagsPromise) {
                this.tagStatus = 'loading'
                return tagsPromise.then(groups => {
                    this.tagGroups = groups
                    this.tagStatus = groups === TAG_GROUPS ? 'fallback' : 'api'
                })
            }
            this.tagStatus = 'loading'
            tagsPromise = getProjectTags({ view: 'groups' }).then(response => {
                const groups = this.parseTagGroups(responseData(response))
                if (!groups.length) throw new Error('标签分组响应为空')
                cachedTagGroups = groups
                this.tagGroups = groups
                this.tagStatus = 'api'
                return groups
            }).catch(() => {
                this.tagStatus = 'fallback'
                tagsPromise = null
                return TAG_GROUPS
            })
            // 两个地图搜索实例共享请求；失败只显示页面标识，不弹出重复错误。
            return tagsPromise
        },
        async runSearch() {
            if (this.areaLnglats.length) this.clearArea()
            this.committedKeyword = this.keyword.trim()
            this.panel = 'result'
            if (this.committedKeyword) pushHistory(this.committedKeyword)
            const requestId = ++this.searchStore.resultRequestId
            this.searchStore.resultStatus = 'loading'
            this.searchStore.resultError = ''
            try {
                const result = await getAllProjects(this.searchParams())
                if (requestId !== this.searchStore.resultRequestId) return
                this.searchStore.remoteProjects = this.adaptResults(result.list)
                this.searchStore.resultStatus = 'api'
            } catch (error) {
                if (requestId !== this.searchStore.resultRequestId) return
                this.searchStore.resultStatus = 'fallback'
                this.searchStore.resultError = error && error.message ? error.message : '项目检索接口暂不可用'
            }
        },
        reset() {
            this.keyword = ''
            this.committedKeyword = ''
            this.filters = { cat: '全部类别', stat: '全部状态', area: '全部区域' }
            this.selectedTags = []
            this.sort = 'rel'
            this.panel = ''
            this.activeCode = null
            this.hoverCode = null
            this.searchStore.remoteProjects = []
            this.searchStore.resultStatus = 'idle'
            this.searchStore.resultError = ''
            this.searchStore.resultRequestId += 1
            this.clearArea()
            mapService.highlightPoi(MAP_PROJECT_GROUP, null)
        },
        togglePanel(name) {
            this.panel = this.panel === name ? '' : name
        },
        toggleTag(tag) {
            const index = this.selectedTags.indexOf(tag)
            if (index >= 0) this.selectedTags.splice(index, 1)
            else this.selectedTags.push(tag)
        },
        clearTags() {
            this.selectedTags = []
            this.panel = ''
        },
        // ── 区域绘制查询：天地图 T.PolygonTool 多边形绘制，区域内项目即查询结果 ──
        // 工具为 mapService 单例（普通模式与全屏模式的搜索面板共用同一工具与图形），
        // 任一实例的重置都能清掉已绘制图形
        drawQuery() {
            const tool = mapService.ensurePolygonTool()
            if (!tool) {
                if (this.$message) this.$message.warning('地图尚未就绪或当前版本不支持绘制工具')
                return
            }
            if (!this._toolBound) {
                tool.addEventListener('draw', this.onAreaDrawn)
                tool.addEventListener('addpoint', this.onDrawAddPoint)
                tool.addEventListener('disabled', this.onDrawDisabled)
                this._toolBound = true
            }
            // 重新绘制：清空上一次的图形、端点与结果
            mapService.clearPolygonGraphics()
            mapService.clearDrawVertices()
            this.areaLnglats = []
            this.drawPointCount = 0
            if (typeof tool.setTips === 'function') tool.setTips('单击取点，双击完成绘制')
            tool.open()
            this.drawing = true
        },
        finishAreaDraw() {
            if (!this.drawing) return
            if (this.drawPointCount < 3) {
                if (this.$message) this.$message.warning('至少绘制 3 个顶点才能完成区域查询')
                return
            }
            const tool = mapService.getPolygonTool()
            if (!tool || typeof tool.endDraw !== 'function') {
                if (this.$message) this.$message.warning('当前地图版本不支持手动完成绘制，请双击地图闭合')
                return
            }
            try {
                // 天地图官方方法：等同于用户双击结束，随后由 draw 事件统一校验并查询。
                tool.endDraw()
            } catch (error) {
                console.warn('[地图区域绘制] 完成绘制失败', error)
                if (this.$message) this.$message.warning('暂时无法完成绘制，请双击地图闭合或取消重绘')
            }
        },
        cancelAreaDraw() {
            this.clearArea()
            mapService.highlightPoi(MAP_PROJECT_GROUP, this.activeCode)
        },
        // 端点小圆圈：白底蓝边（r4 对应 10px 直径，含 2px 描边），随取点实时重绘（mapService 单例管理）
        onDrawAddPoint(e) {
            const points = (e && e.currentLnglats) || []
            this.drawPointCount = normalizePolygonLnglats(points).length
            mapService.renderDrawVertices(points)
        },
        onAreaDrawn(e) {
            const tool = mapService.getPolygonTool()
            if (tool && typeof tool.close === 'function') tool.close()
            this.drawing = false
            const polygon = normalizePolygonLnglats(e && e.currentLnglats)
            this.drawPointCount = polygon.length
            // 必须至少 3 个有效顶点才能形成区域（不足则清空本次绘制）
            if (polygon.length < 3) {
                mapService.clearPolygonGraphics()
                mapService.clearDrawVertices()
                if (Date.now() - lastAreaWarnAt > 600) {
                    lastAreaWarnAt = Date.now()
                    if (this.$message) this.$message.warning('绘制区域至少需要 3 个顶点，请重新绘制')
                }
                return
            }
            // 已绘制的多边形与端点圆圈保留展示（同原型），作为查询区域示意
            this.areaLnglats = polygon
            this.panel = 'result'
            this.activeCode = null
            this.hoverCode = null
            this.runAreaSearch()
        },
        async runAreaSearch() {
            const requestId = ++this.searchStore.resultRequestId
            this.searchStore.resultStatus = 'loading'
            this.searchStore.resultError = ''
            try {
                const response = await searchProjectsByPolygon({
                    polygon: this.areaLnglats.map(point => [point.lng, point.lat]),
                    coordinateSystem: 'WGS84',
                    filters: this.searchParams()
                })
                if (requestId !== this.searchStore.resultRequestId) return
                const result = pageData(response)
                this.searchStore.remoteProjects = this.adaptResults(result.list)
                this.searchStore.resultStatus = 'api'
                if (result.total > result.list.length) {
                    this.searchStore.resultError = `接口返回共 ${result.total} 条，当前仅收到 ${result.list.length} 条；文档未提供空间检索分页参数。`
                }
            } catch (error) {
                if (requestId !== this.searchStore.resultRequestId) return
                this.searchStore.resultStatus = 'fallback'
                this.searchStore.resultError = error && error.message ? error.message : '空间检索接口暂不可用'
            }
            // 区域内的 POI 全部高亮；接口失败时 list 自动使用本地射线法降级。
            mapService.highlightPoi(MAP_PROJECT_GROUP, this.list.map(row => row.project.code))
        },
        onDrawDisabled() {
            // ESC 或手动关闭工具时结束绘制态（不清空已绘制图形与结果）
            this.drawing = false
        },
        clearArea() {
            this.areaLnglats = []
            this.drawPointCount = 0
            this.drawing = false
            const tool = mapService.getPolygonTool()
            if (tool && typeof tool.close === 'function') tool.close()
            mapService.clearPolygonGraphics()
            mapService.clearDrawVertices()
        },
        previewHighlight(project) {
            this.hoverCode = project.code
            mapService.highlightPoi(MAP_PROJECT_GROUP, project.code)
        },
        clearPreview() {
            this.hoverCode = null
            mapService.highlightPoi(MAP_PROJECT_GROUP, this.activeCode)
        },
        select(project) {
            this.activeCode = project.code
            this.hoverCode = project.code
            mapService.highlightPoi(MAP_PROJECT_GROUP, project.code)
            mapService.panTo(project.lng, project.lat)
            // 打开「投资进度详情」弹窗（与投资监管-投资进度列表详情共用）
            openProjectDetail(project)
        },
        loadHistory() {
            // 历史记录由 searchStore 模块加载时恢复，这里保留空实现以兼容原调用
        },
        removeHistory(query) {
            removeStoreHistory(query)
        },
        clearHistory() {
            clearStoreHistory()
        },
        applyHistory(query) {
            this.keyword = query
            this.runSearch()
        },
        // 相对时间：刚刚 / N 分钟前 / N 小时前 / 月-日（与原型一致）
        timeAgo(t) {
            const d = (Date.now() - t) / 1000
            if (d < 60) return '刚刚'
            if (d < 3600) return Math.floor(d / 60) + ' 分钟前'
            if (d < 86400) return Math.floor(d / 3600) + ' 小时前'
            const dt = new Date(t)
            return (dt.getMonth() + 1) + '-' + dt.getDate()
        }
    }
}
</script>

<style lang="scss" scoped>
.map-search {
    position: absolute;
    top: 64px;
    z-index: 1100;
    width: 480px;
    max-height: calc(100% - 184px);
    display: flex;
    flex-direction: column;
    gap: 4px;
    pointer-events: auto;
    color: $screen-text-dark;
    font-size: 13px;
    transition: left 0.35s ease;

    &__card,
    &__panel {
        border: 1px solid $screen-module-border;
        border-radius: 8px;
        background: $--color-white;
        box-shadow: 0 4px 10px rgba(36, 60, 96, 0.14);
    }

    &__card {
        padding: 0 8px 0 12px;
    }

    &__bar {
        height: 40px;
        display: flex;
        align-items: center;
        gap: 4px;
    }

    &__mag {
        flex: 0 0 16px;
        width: 16px;
        height: 16px;
        color: $screen-text-muted;
    }

    input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: $screen-text-dark;
        font-size: 13px;

        &::placeholder {
            color: $screen-text-muted;
        }
    }

    &__btn {
        flex: 0 0 auto;
        height: 28px;
        padding: 0 12px;
        border: 0;
        border-radius: 6px;
        background: rgba($screen-blue, 0.12);
        color: $screen-text-label;
        cursor: pointer;
        white-space: nowrap;

        &--primary {
            background: $screen-blue;
            color: #fff;
        }

        &--small {
            height: 22px;
            padding: 0 8px;
            font-size: 12px;
        }

        &.is-active {
            background: $screen-blue;
            color: #fff;
        }
    }

    &__icon {
        flex: 0 0 28px;
        width: 28px;
        height: 28px;
        padding: 0;
        display: grid;
        place-items: center;
        border: 0;
        border-radius: 6px;
        background: rgba($screen-blue, 0.08);
        color: $screen-text-label;
        cursor: pointer;

        &.is-active {
            background: $screen-blue;
            color: #fff;
        }

        svg {
            width: 14px;
            height: 14px;
        }
    }

    &__filters {
        height: 36px;
        display: flex;
        align-items: center;
        gap: 6px;
        border-top: 1px solid $screen-card-border;

        select {
            width: 92px;
            height: 24px;
            padding: 0 6px;
            border: 1px solid $screen-card-border;
            border-radius: 4px;
            background: rgba(255, 255, 255, 0.85);
            color: $screen-text-body;
            font-size: 12px;
        }

        .map-search__btn {
            margin-left: auto;
        }
    }

    &__label {
        flex: 0 0 auto;
        color: $screen-text-muted;
        font-size: 12px;
    }

    &__panel {
        overflow: hidden;
    }

    &__head {
        height: 32px;
        padding: 0 12px;
        display: flex;
        align-items: center;
        gap: 8px;
        border-bottom: 1px solid $screen-card-border;
        color: $screen-text-body;
        font-size: 12px;

        b {
            color: $screen-blue;
            font-size: 14px;
        }
    }

    // 条件标题：占满剩余空间，过长省略（悬浮看完整），不与排序按钮争抢
    &__head-title {
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: $screen-text-muted;
    }

    &__count {
        flex: 0 0 auto;
        white-space: nowrap;
    }

    &__sorts {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        gap: 4px;
    }

    &__list {
        max-height: 260px;
        overflow-y: auto;
        @include screen-scrollbar(6px);
    }

    &__row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        border-left: 2px solid transparent;
        cursor: pointer;

        &:hover,
        &.is-active {
            border-left-color: $screen-blue;
            background: rgba($screen-blue, 0.08);
        }
    }

    &__no {
        flex: 0 0 20px;
        color: $screen-text-muted;
        font-size: 12px;
        text-align: right;
    }

    &__mid {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 1px;
    }

    &__name {
        color: $screen-text-dark;
        font-size: 14px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;

        em {
            color: $screen-blue;
            font-style: normal;
        }
    }

    &__sub {
        color: $screen-text-muted;
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &__rate {
        flex: 0 0 52px;
        display: flex;
        flex-direction: column;
        align-items: flex-end;

        b {
            color: $screen-text-dark;
            font-size: 14px;
        }

        s {
            color: $screen-text-muted;
            font-size: 12px;
            text-decoration: none;
            white-space: nowrap;
        }
    }

    &__empty {
        padding: 24px 12px;
        color: $screen-text-muted;
        font-size: 12px;
        text-align: center;
    }

    &__tag-group,
    &__tag-footer {
        padding: 6px 12px;
        border-bottom: 1px solid $screen-card-border;
    }

    &__tag-footer:last-child {
        border-bottom: 0;
    }

    &__chips {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
    }

    &__chip {
        height: 24px;
        padding: 0 10px;
        border: 0;
        border-radius: 12px;
        background: rgba($screen-blue, 0.08);
        color: $screen-text-label;
        font-size: 12px;
        cursor: pointer;

        b {
            margin-left: 2px;
            opacity: 0.65;
        }

        &.is-active {
            background: $screen-blue;
            color: #fff;
        }
    }

    &__tag-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: $screen-text-muted;
        font-size: 12px;
    }

    &__history {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        color: $screen-text-body;
        font-size: 12px;
        cursor: pointer;

        &:hover {
            background: rgba($screen-blue, 0.08);
        }

        button {
            flex: 0 0 auto;
            border: 0;
            background: transparent;
            color: $screen-text-muted;
            cursor: pointer;
        }
    }

    &__history-time {
        flex: 0 0 auto;
        color: $screen-text-muted;
        white-space: nowrap;
    }

    &__history-q {
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
}

// 区域绘制辅助栏：固定于地图上方，全屏时由 drawTipStyle 收紧顶部间距
.map-draw-tip {
    position: fixed;
    left: 50%;
    z-index: 1200;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 12px;
    height: 34px;
    box-sizing: border-box;
    padding: 0 8px 0 12px;
    border-radius: 6px;
    background: rgba(5, 13, 42, 0.88);
    box-shadow: 0 4px 10px rgba(36, 60, 96, 0.18);
    color: #fff;
    font-size: 12px;
    white-space: nowrap;
    pointer-events: auto;

    b {
        color: #7fb5ff;
        font-weight: 700;
    }

    &__btn {
        flex: 0 0 auto;
        height: 22px;
        padding: 0 10px;
        border: 0;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.18);
        color: #fff;
        font-size: 12px;
        cursor: pointer;

        &--primary {
            background: $screen-blue;
        }

        &:disabled {
            opacity: 0.45;
            cursor: not-allowed;
        }
    }
}

// 项目图例：地图左下角（样式对齐原型 mlegend）
// position: fixed——页面实例在 ScreenAdapter 内（transform 容器，等效视口），
// 全屏实例在地图容器（全屏元素）内，两处都锚定视口左下角
.map-legend {
    position: fixed;
    bottom: 24px;
    z-index: 1000;
    width: 186px;
    box-sizing: border-box;
    padding: 12px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 10px rgba(36, 60, 96, 0.14);
    pointer-events: auto;
    // 与搜索卡一致：左侧面板折叠/展开时平滑移动
    transition: left 0.35s ease;

    &__title {
        margin-bottom: 4px;
        font-size: 12px;
        font-weight: 700;
        color: $screen-text-body;
    }

    &__item {
        display: flex;
        align-items: center;
        gap: 4px;
        height: 18px;
        font-size: 12px;
        color: $screen-text-body;
        white-space: nowrap;

        i {
            width: 10px;
            height: 10px;
            flex: 0 0 10px;
            border-radius: 3px;
        }
    }
}
</style>
