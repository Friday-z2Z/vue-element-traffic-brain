// 投资监管详情面板数据（对应设计稿）
// 数据来源：src/views/screen/pages/page-one/components/ProjectOnline/data/battleData.js
// 以下为「由筛选后项目列表构建」的函数，配合 filterStore 实现数据联动
import { projects } from '../../data/battleData'

const CAT_LABEL = { continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }
const LIGHT_TO_STATUS = { green: 'normal', yellow: 'watch', red: 'lag' }
const toYi = v => (v == null ? 0 : +(v / 10000).toFixed(2)) // 万元 → 亿元

// 顶部页签：仅「投资监管」有完整内容，其余为占位（value 供 ScreenSegmenter 使用）
export const superviseTabs = [
    { value: 'invest', label: '投资监管' },
    { value: 'pre', label: '前期进度' },
    { value: 'advance', label: '项目推进' },
    { value: 'issue', label: '问题监测' }
]

// 行业筛选（与项目行业标签保持一致）
export const industryOptions = ['全部行业', '公路', '水运', '市政', '铁路']

// 投资进度状态筛选
export const investStatusTabs = [
    { label: '全部', value: 'all' },
    { label: '正常', value: 'normal' },
    { label: '需关注', value: 'watch' }
]

// 每张卡片的投资指标（亿元），与进度条基准对齐
const metricsOf = p => ([
    { key: 'yearPlan', label: '年度计划', value: toYi(p.yearPlan), color: '#3d7cf6' },
    { key: 'totalPlan', label: '累计计划', value: toYi(p.cumPlan), color: '#22c7a5' },
    { key: 'totalDone', label: '累计实际', value: toYi(p.cumActual), color: '#22c7a5' },
    { key: 'monthPlan', label: '当月计划', value: toYi(p.monthPlan), color: '#f5a623' },
    { key: 'monthDone', label: '当月实际', value: toYi(p.monthActual), color: '#ffc93c' }
])

// status: normal 正常 / watch 需关注 / lag 滞后（用于圆点配色与筛选）
export function buildInvestProjects(list) {
    // 按年度计划投资（万元）从高到低排列
    return [...list]
        .sort((a, b) => (b.yearPlan || 0) - (a.yearPlan || 0))
        .map(p => ({
            id: p.id,
            name: p.name,
            tags: [p.region, CAT_LABEL[p.category]],
            status: LIGHT_TO_STATUS[p.light] || 'watch',
            metrics: metricsOf(p)
        }))
}

// 投资情况汇总表（年度/当月 计划-完成-完成率），来自聚合后的 overview
export function buildInvestSummary(agg) {
    const inv = agg.overview.invest
    return [
        { key: 'year', label: '2026年计划投资', plan: inv.yearPlanYi, done: inv.cumActualYi, rate: inv.rate },
        {
            key: 'month',
            label: '10月计划/完成',
            plan: inv.monthPlanYi,
            done: inv.monthActualYi,
            rate: inv.monthPlanYi ? (inv.monthActualYi / inv.monthPlanYi * 100).toFixed(1) + '%' : '0.0%'
        }
    ]
}

export { projects }
