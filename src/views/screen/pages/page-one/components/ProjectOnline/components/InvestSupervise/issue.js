// 「问题监测」页签数据构建（项目清单来自挂图作战台账，随所在地筛选联动）
import { LIGHT_STYLE } from './advance'

// ── 问题状态归类 ──────────────────────────────────────────────
// none 暂无问题 / listed 详见问题清单 / resolved 已化解·正常推进 / issue 有具体问题
export function classifyProblem(text) {
    const v = String(text || '').trim()
    if (!v || v === '/' || v.startsWith('暂无')) return 'none'
    if (v.startsWith('详见')) return 'listed'
    if (/已化解|已协调进场|已复工|恢复正常|无实际性影响/.test(v)) return 'resolved'
    return 'issue'
}

// ── 问题类型（按主因归类，关键字依序匹配取首个命中） ─────────
export const ISSUE_TYPE_RULES = [
    { key: 'land', label: '征地拆迁', color: '#e05a5a', words: /征迁|拆迁|坟墓|迁移|拆除|阻工|管线迁改/ },
    { key: 'use', label: '用地报批', color: '#f5a623', words: /土地|用地|基本农田|永农|供地|征收/ },
    { key: 'fund', label: '拨资金', color: '#f0b13a', words: /资金|筹资|筹措|拨付|债券|融资/ },
    { key: 'approve', label: '前期报批', color: '#4b83e6', words: /批复|审批|报批|审查|初设|工可|委托|代建/ },
    { key: 'plan', label: '建设计划调整', color: '#22c7a5', words: /计划|调整|工期|节点/ }
]

export function classifyIssueType(text) {
    const v = String(text || '')
    // 主因 = 关键字在问题描述中最先出现的类型（长文本常涉及多类问题）
    let best = null
    ISSUE_TYPE_RULES.forEach(rule => {
        const pos = v.search(rule.words)
        if (pos >= 0 && (!best || pos < best.pos)) best = { key: rule.key, pos }
    })
    return best ? best.key : 'plan'
}

// ── 亮灯总览 ─────────────────────────────────────────────────
// 格子按红→黄→绿排列，黄灯及以上（红+黄）在头部以粉色底强调
export function buildLightOverview(list) {
    const counts = { green: 0, yellow: 0, red: 0 }
    list.forEach(p => {
        if (counts[p.light] != null) counts[p.light] += 1
    })
    const total = list.length
    const rank = { red: 0, yellow: 1, green: 2 }
    const percent = n => (total ? (n / total * 100).toFixed(1) : '0.0')
    return {
        total,
        alertCount: counts.red + counts.yellow,
        greenRate: percent(counts.green),
        cells: list
            .filter(p => rank[p.light] != null)
            .slice()
            .sort((a, b) => rank[a.light] - rank[b.light])
            .map((p, i) => ({ id: `${p.id}-${i}`, light: p.light })),
        legend: [
            { key: 'green', label: '绿灯', value: counts.green, percent: percent(counts.green), color: '#1a9e6a' },
            { key: 'yellow', label: '黄灯', value: counts.yellow, percent: percent(counts.yellow), color: '#cf9218' },
            { key: 'red', label: '红灯', value: counts.red, percent: percent(counts.red), color: '#e05a5a' }
        ]
    }
}

// ── 亮灯分类统计（按项目类型逐行统计灯色） ───────────────────
const LIGHT_CATEGORY_ROWS = [
    { label: '续建项目', sub: '按投资完成率', categories: ['continued'] },
    { label: '促开工项目', sub: '按节点报批', categories: ['starting'] },
    { label: '促开工转在建', sub: '按节点报批', categories: ['toBuilding'] }
]

const LIGHT_SEGMENT_META = [
    { key: 'green', label: '绿', color: '#1a9e6a' },
    { key: 'yellow', label: '黄', color: '#cf9218' },
    { key: 'red', label: '红', color: '#e05a5a' }
]

export function buildLightCategoryRows(list) {
    return LIGHT_CATEGORY_ROWS.map(row => {
        const counts = { green: 0, yellow: 0, red: 0 }
        list.filter(p => row.categories.includes(p.category)).forEach(p => {
            if (counts[p.light] != null) counts[p.light] += 1
        })
        // 右侧计数胶囊与分段条仅展示非零灯色
        const countsList = LIGHT_SEGMENT_META
            .filter(meta => counts[meta.key] > 0)
            .map(meta => ({ ...meta, value: counts[meta.key] }))
        return { ...row, ...counts, countsList }
    })
}

// ── 项目问题分布（环图 + 图例） ───────────────────────────────
const PROBLEM_DIST_META = [
    { key: 'issue', label: '有具体问题', color: '#4b83e6' },
    { key: 'resolved', label: '已化解/正常推进', color: '#22c7a5' },
    { key: 'listed', label: '详见问题清单', color: '#f5a623' },
    { key: 'none', label: '暂无问题', color: '#62b58f' }
]

export function buildProblemDist(list) {
    const dist = { issue: 0, resolved: 0, listed: 0, none: 0 }
    list.forEach(p => {
        dist[classifyProblem(p.problems)] += 1
    })
    return {
        total: list.length,
        // 环心「有问题」= 除暂无外的项目数
        center: dist.issue + dist.resolved + dist.listed,
        items: PROBLEM_DIST_META.map(meta => ({ ...meta, value: dist[meta.key] }))
    }
}

// ── 问题类型分布（固定展示五个类型行，条宽按最大值归一） ─────
export function buildIssueTypes(list) {
    const counts = {}
    list.forEach(p => {
        if (classifyProblem(p.problems) === 'none') return
        const key = classifyIssueType(p.problems)
        counts[key] = (counts[key] || 0) + 1
    })
    return ISSUE_TYPE_RULES.map(rule => ({ ...rule, value: counts[rule.key] || 0 }))
}

// ── 重点关注项目（有问题的项目，红→黄→绿排序） ───────────────
// 红灯/黄灯卡使用警示底图并展示投资完成率；绿灯（重点关注）卡使用普通底图
const FOCUS_LIGHT_TEXT = { red: '红灯', yellow: '黄灯', green: '重点关注' }

export function buildFocusProjects(list) {
    const rank = { red: 0, yellow: 1, green: 2 }
    return list
        .filter(p => classifyProblem(p.problems) !== 'none' && FOCUS_LIGHT_TEXT[p.light])
        .slice()
        .sort((a, b) => (rank[a.light] ?? 3) - (rank[b.light] ?? 3))
        .map(p => ({
            id: p.id,
            name: p.name,
            unit: p.unit,
            light: p.light,
            lightStyle: LIGHT_STYLE[p.light] || LIGHT_STYLE.green,
            lightText: FOCUS_LIGHT_TEXT[p.light],
            text: String(p.problems || '').trim().replace(/\s+/g, ' '),
            rate: p.totalInvest ? +((p.totalInvested || 0) / p.totalInvest * 100).toFixed(1) : null
        }))
}
