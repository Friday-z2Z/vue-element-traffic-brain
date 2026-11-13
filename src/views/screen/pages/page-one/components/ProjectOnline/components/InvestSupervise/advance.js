// 「项目推进」页签数据与构建函数
// 项目清单来自挂图作战台账 battleData.js（按类别 / 所在地 / 行业 / 关键词联动）
import { industryOptions } from './invest'
import { regionOptions } from '../../selectors'

// 类别分段（计数沿用设计稿口径），默认选中「续建项目」
export const advanceCategories = [
    { label: '续建项目', value: 'continued', count: 27 },
    { label: '促开工项目', value: 'starting', count: 9 },
    { label: '促开工转在建', value: 'toBuilding', count: 3 }
]

// 所在地下拉：面板内首项按设计稿显示「宁波市」（全市）
export const advanceRegionOptions = regionOptions.map(item =>
    item.value === 'all' ? { ...item, label: '宁波市' } : item
)
// 行业下拉：首项为「不筛选」，促开工类别按设计稿显示「水运合计」
const INDUSTRY_ITEMS = industryOptions.slice(1).map(label => ({ label, value: label }))
export const INDUSTRY_ALL = 'all'
export function buildIndustryOptions(category) {
    const first = category === 'starting' ? '水运合计' : '全部行业'
    return [{ label: first, value: INDUSTRY_ALL }].concat(INDUSTRY_ITEMS)
}

// 促开工项目前期审批节点（设计稿基准口径）
export const startingStages = [
    { key: 'gongke', label: '工可批复', date: '2026.4' },
    { key: 'chushe', label: '初设批复', date: '2026.7' },
    { key: 'shigongtu', label: '施工图批复', date: '2026.10' },
    { key: 'tudibao', label: '土地批复', date: '2026.11' },
    { key: 'shigongxuke', label: '施工许可', date: '2026.12' }
]

// 台账里没有独立行业字段，按项目名称推断，供行业下拉筛选使用
export function inferIndustry(name) {
    const text = String(name || '')
    if (/铁路|高铁|轨道|地铁/.test(text)) return '铁路'
    if (/港|码头|航道|水运/.test(text)) return '水运'
    if (/市政|管网|污水|城市道路/.test(text)) return '市政'
    return '公路'
}

// 灯标签前的圆点是带高光的立体发光球，三种灯各一套渐变与光晕
const lightDot = (light, dark, glow) => ({
    dotBackground: `radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0) 44%), radial-gradient(circle at 62% 70%, ${dark} 0%, ${light} 58%, ${light} 100%)`,
    dotShadow: `0 0 6px ${glow}`
})

// 灯标签样式（彩字浅底 + 高光发光圆点），问题监测重点关注卡片同样复用
export const LIGHT_STYLE = {
    green: {
        text: '绿灯', color: '#1a9e6a', background: 'rgba(26, 158, 106, 0.14)',
        ...lightDot('#2ad48d', '#0e9e63', 'rgba(26, 190, 120, 0.65)')
    },
    yellow: {
        text: '黄灯', color: '#cf9218', background: 'rgba(245, 166, 35, 0.16)',
        ...lightDot('#ffc94d', '#e09a12', 'rgba(245, 175, 45, 0.65)')
    },
    red: {
        text: '红灯', color: '#e05a5a', background: 'rgba(224, 90, 90, 0.14)',
        ...lightDot('#ff7b7b', '#dc4a4a', 'rgba(235, 90, 90, 0.65)')
    }
}

// 促开工项目首屏灯色按设计稿基准展示（绿 / 黄 / 红 / 绿 / 绿 / 绿）
const STARTING_LIGHT_FIXTURE = ['green', 'yellow', 'red', 'green', 'green', 'green']
const STARTING_TAGS = ['公路', '高速公路']
const CONTINUED_TAGS = ['公路', '城市公路']

// 形象进度兜底值（设计稿基准：年度目标 77%、总体进度 66.5%）
const DEFAULT_TARGET_RATE = 77
const DEFAULT_ACTUAL_RATE = 66.5
// 首个项目与「投资进度详情」弹窗中的总体形象进度保持一致
const ACTUAL_RATE_FIXTURE = { 1: 66.5 }

const parseRate = (text, fallback) => {
    const matched = String(text === null || text === undefined ? '' : text).match(/([\d.]+)/)
    return matched ? +matched[1] : fallback
}

// 促开工转在建顶部汇总（设计稿口径：项目数 / 总投资 / 2026年投资计划 / 1-6月完成投资）
// 「1-6月完成投资」取台账累计完成投资 cumActual（当前统计期即 1-6 月）
export function buildToBuildingStats(list) {
    const sum = key => list.reduce((s, p) => s + (p[key] || 0), 0)
    return {
        count: list.length,
        totalInvest: (sum('totalInvest') / 10000).toFixed(2),
        yearPlan: (sum('yearPlan') / 10000).toFixed(2),
        halfYear: (sum('cumActual') / 10000).toFixed(2)
    }
}

export function buildAdvanceProjects(list, category) {
    const isStarting = category === 'starting'
    return list.map((p, i) => {
        const lightKey = isStarting && i < STARTING_LIGHT_FIXTURE.length
            ? STARTING_LIGHT_FIXTURE[i]
            : (p.light || 'green')
        return {
            id: p.id,
            seq: String(i + 1).padStart(2, '0'),
            name: p.name,
            amount: ((p.totalInvest || 0) / 10000).toFixed(2),
            light: LIGHT_STYLE[lightKey] || LIGHT_STYLE.green,
            tags: isStarting ? STARTING_TAGS : CONTINUED_TAGS,
            stages: isStarting ? startingStages : null,
            targetRate: parseRate(p.q4Target, DEFAULT_TARGET_RATE),
            actualRate: ACTUAL_RATE_FIXTURE[p.id] === undefined
                ? parseRate(p.octImageProgress, DEFAULT_ACTUAL_RATE)
                : ACTUAL_RATE_FIXTURE[p.id],
            industry: inferIndustry(p.name)
        }
    })
}
