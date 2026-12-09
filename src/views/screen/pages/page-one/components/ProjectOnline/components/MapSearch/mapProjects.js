import Vue from 'vue'
import { filterState } from '../../filterStore'

export const MAP_PROJECT_GROUP = 'project-online-map'

// 地图点位/搜索结果点击 → 打开「投资进度详情」弹窗（page-one 监听并承载弹窗）
export const PROJECT_DETAIL_EVENT = 'project-online-open-detail'

// 工程在线地图点位：与参考原型“宁波交通大脑-内畅外联”保持一致，供撒点、搜索、悬浮卡片共用
export const MAP_PROJECTS = [
    {
        code: 'NB-2026-GL-001',
        name: 'G15沈海高速宁波西坞至麻岙岭段改扩建工程',
        cat: '在建',
        imp: '省级重点',
        rate: 62,
        color: '#2C87FF',
        lng: 121.5498,
        lat: 29.8740,
        tags: ['重点项目', '省级项目', '高速', '改扩建'],
        ptype: '公路',
        invest: '12,860 万元',
        area: '宁波市',
        place: '鄞州区、海曙区',
        unit: '宁波市公路与运输管理中心',
        start: '2026-03',
        end: '2027-09',
        desc: '高速公路改扩建 38.5 公里，设计速度 100 km/h，双向六车道，含桥梁 12.3 公里、隧道 5.8 公里、互通立交 3 座。'
    },
    {
        code: 'NB-2026-GL-002',
        name: '228国道海曙段（姚江一通道）',
        cat: '在建',
        imp: '市级重点',
        rate: 45,
        color: '#2C87FF',
        lng: 121.8580,
        lat: 29.9000,
        tags: ['重点项目', '市级项目', '国道'],
        ptype: '公路',
        invest: '45,200 万元',
        area: '宁波市',
        place: '海曙区',
        unit: '宁波市交通工程建设集团',
        start: '2025-06',
        end: '2027-12',
        desc: '一级公路标准，全长 18.6 公里，双向六车道，含特大桥 2 座、互通 3 处。'
    },
    {
        code: 'NB-2026-GL-003',
        name: '杭甬高速复线三期工程',
        cat: '促开工',
        imp: '省级重点',
        rate: 12,
        color: '#F89533',
        lng: 121.1540,
        lat: 30.0370,
        tags: ['重点项目', '省级项目', '高速', '改扩建'],
        ptype: '公路',
        invest: '62,400 万元',
        area: '宁波市',
        place: '余姚市',
        unit: '浙江省交通投资集团',
        start: '2026-01',
        end: '2028-06',
        desc: '高速公路改扩建 26.4 公里，设计速度 120 km/h，双向八车道。'
    },
    {
        code: 'NB-2026-GL-004',
        name: '甬台温高速改扩建宁波段一期工程',
        cat: '在建',
        imp: '省级重点',
        rate: 71,
        color: '#F89533',
        lng: 121.7230,
        lat: 29.9490,
        tags: ['重点项目', '省级项目', '高速', '改扩建'],
        ptype: '公路',
        invest: '98,000 万元',
        area: '宁波市',
        place: '镇海区、北仑区',
        unit: '宁波交通工程建设集团',
        start: '2024-09',
        end: '2027-06',
        desc: '高速公路改扩建 42.8 公里，含桥梁 9 座、隧道 2 座。'
    },
    {
        code: 'NB-2026-GL-005',
        name: '杭州湾跨海二通道（宁波侧）工程',
        cat: '规划计划',
        imp: '省级重点',
        rate: 3,
        color: '#A7CBFF',
        lng: 121.3000,
        lat: 30.2200,
        tags: ['重点项目', '省级项目', '跨海通道'],
        ptype: '公路',
        invest: '420,000 万元',
        area: '宁波市',
        place: '慈溪市、前湾新区',
        unit: '宁波市交通发展中心',
        start: '2027-01',
        end: '2031-12',
        desc: '跨海通道全长 32.6 公里，双向六车道，含跨海主桥 1 座。'
    },
    {
        code: 'NB-2026-GL-006',
        name: '甬舟高速复线二期工程',
        cat: '规划计划',
        imp: '市级重点',
        rate: 5,
        color: '#A7CBFF',
        lng: 121.8770,
        lat: 29.3880,
        tags: ['重点项目', '市级项目', '高速', '跨海通道'],
        ptype: '公路',
        invest: '92,000 万元',
        area: '宁波市',
        place: '北仑区、象山县',
        unit: '宁波市交通发展中心',
        start: '2027-06',
        end: '2030-12',
        desc: '高速公路新建 21.5 公里，含跨海桥梁 2 座。'
    },
    {
        code: 'NB-2026-GL-007',
        name: '329国道望海北路至九龙大道公路工程',
        cat: '在建（滞后）',
        imp: '市级重点',
        rate: 58,
        color: '#F43F5E',
        lng: 121.4290,
        lat: 29.3770,
        tags: ['重点项目', '市级项目', '国道', '滞后'],
        ptype: '公路',
        invest: '18,600 万元',
        area: '宁波市',
        place: '宁海县',
        unit: '宁海县交通建设投资有限公司',
        start: '2025-03',
        end: '2026-12',
        desc: '一级公路新建 9.8 公里，双向四车道，当前滞后 15 天。'
    }
]

export const PROJECTS_UPDATED_EVENT = 'project-online-projects-updated'
export const mapState = new Vue({
    data: { projects: MAP_PROJECTS.slice() }
})

export function setMapProjects(projects) {
    if (Array.isArray(projects)) mapState.projects = projects
}

export const CATEGORY_OPTIONS = ['全部类别', '规划计划', '促开工', '在建', '滞后']
export const STATUS_OPTIONS = ['全部状态', '正常推进', '滞后']
export const AREA_OPTIONS = [
    '全部区域', '北仑区', '奉化区', '宁海县', '海曙区',
    '象山县', '余姚市', '前湾新区', '鄞州区', '镇海区', '慈溪市'
]
export const TAG_GROUPS = [
    { group: '项目类别', tags: ['重点项目', '省级项目', '市级项目'] },
    { group: '建设阶段', tags: ['规划计划', '促开工', '在建', '滞后'] },
    { group: '工程类型', tags: ['高速', '国道', '跨海通道', '改扩建'] }
]

export function hasTag(project, tag) {
    if (!project) return false
    if (tag === '滞后') return project.cat.indexOf('滞后') >= 0
    if (tag === '在建') return project.cat.indexOf('在建') >= 0
    return (project.tags || []).indexOf(tag) >= 0 ||
        project.cat === tag ||
        project.imp === tag
}

const escapeHtml = value => String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

/** 生成 POI 悬浮卡片 HTML（样式由 mapService 注入） */
export function buildTooltipHtml(project) {
    const tags = (project.tags || []).map(tag =>
        `<span class="map-poi-tooltip__tag${tag === '滞后' ? ' map-poi-tooltip__tag--danger' : ''}">${escapeHtml(tag)}</span>`
    ).join('')
    const row = (label, value) =>
        `<div class="map-poi-tooltip__row"><span>${label}：</span><b>${escapeHtml(value)}</b></div>`
    return [
        `<div class="map-poi-tooltip__head">` +
            `<span class="map-poi-tooltip__title">${escapeHtml(project.name)}</span>` +
            `<div class="map-poi-tooltip__tags">${tags}</div>` +
        `</div>`,
        '<div class="map-poi-tooltip__grid">',
        row('项目阶段', project.cat),
        row('项目类型', project.ptype),
        row('项目总投资', project.invest),
        row('项目编码', project.code),
        row('建设单位', project.unit),
        row('所属区县', project.place),
        row('建设时间', project.start),
        row('完成时间', project.end),
        '</div>',
        `<div class="map-poi-tooltip__desc"><em>项目概述：</em>${escapeHtml(project.desc)}</div>`
    ].join('')
}

/** 转换为 mapService.addPois 可用的点位配置 */
export function buildMapPoints(projects = mapState.projects) {
    return projects.filter(project => Number.isFinite(project.lng) && Number.isFinite(project.lat) && (project.lng || project.lat)).map(project => ({
        lng: project.lng,
        lat: project.lat,
        // 不传 name，避免地图点位下方显示固定标题；项目名称仅在悬浮卡片中展示
        code: project.code,
        color: project.color,
        iconShape: 'pin',
        tooltip: buildTooltipHtml(project),
        // 点击地图 POI → 打开「投资进度详情」弹窗
        onClick: () => openProjectDetail(project)
    }))
}

/** 通知 page-one 打开「投资进度详情」弹窗（与投资监管-投资进度列表详情共用同一弹窗组件） */
export function openProjectDetail(project) {
    const bus = Vue.prototype.$EventBus
    if (bus && project) bus.$emit(PROJECT_DETAIL_EVENT, project)
}

// ── 地图项目 → 投资台账项目匹配 ─────────────────────────────
// 去掉空白与中英文标点后再比较，避免括号/连字符干扰
const normalizeName = value => String(value == null ? '' : value)
    .replace(/[\s（）()【】·—\-、，,。]/g, '')

// 最长公共子序列长度（不要求连续，容忍“宁波段/北段”等地域插入词）
function lcsLength(a, b) {
    const m = a.length
    const n = b.length
    if (!m || !n) return 0
    let prev = new Array(n + 1).fill(0)
    for (let i = 1; i <= m; i++) {
        const curr = [0]
        for (let j = 1; j <= n; j++) {
            curr[j] = a[i - 1] === b[j - 1]
                ? prev[j - 1] + 1
                : Math.max(prev[j], curr[j - 1])
        }
        prev = curr
    }
    return prev[n]
}

// 公共前缀长度（同一路段名开头，如“甬舟高速复线…”）
function commonPrefixLength(a, b) {
    let i = 0
    while (i < a.length && i < b.length && a[i] === b[i]) i++
    return i
}

/**
 * 按名称把地图项目匹配到投资台账项目 id（供「投资进度详情」弹窗取数）。
 * 精确/互相包含直接命中；否则取「公共子序列重合度」与「公共前占比」的较高者，
 * 低于 55% 视为无匹配。
 * @returns {number|null} 台账项目 id，无匹配返回 null（弹窗自行回退到首个台账项目）
 */
export function matchInvestProjectId(mapName) {
    const target = normalizeName(mapName)
    if (!target) return null
    let bestId = null
    let bestScore = 0
    filterState.projects.forEach(project => {
        const name = normalizeName(project.name)
        let score = 0
        if (name === target || name.indexOf(target) >= 0 || target.indexOf(name) >= 0) {
            score = 100
        } else {
            const lcsRatio = lcsLength(target, name) / Math.max(target.length, name.length) * 100
            const prefixRatio = commonPrefixLength(target, name) / Math.min(target.length, name.length) * 100
            score = Math.round(Math.max(lcsRatio, prefixRatio))
        }
        if (score > bestScore) {
            bestScore = score
            bestId = project.id
        }
    })
    return bestScore >= 55 ? bestId : null
}
