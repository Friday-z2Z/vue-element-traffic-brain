import OverviewSelects from './components/OverviewSelects'
import OverviewContent from './components/OverviewContent'
import TrendContent from './components/TrendContent'
import RegionContent from './components/RegionContent'
import RegionFilters from './components/RegionFilters'
import YearPicker from './components/YearPicker'
import ProgressContent from './components/ProgressContent'
import ProgressExtra from './components/ProgressContent/ProgressExtra'
import QualityContent from './components/QualityContent'
import QualityExtra from './components/QualityContent/QualityExtra'
import CreditContent from './components/CreditContent'
import CreditExtra from './components/CreditContent/CreditExtra'

// 工程在线左右两侧面板清单（对应设计稿位置，从上到下）
// component：面板主体内容；extra：标题栏右侧操作区（下拉框、年份选择器等）
// fill：设为 true 时面板撑满列高，默认按内容自适应高度
// 后续逐个补内容时，给对应项加上组件即可，模板无需改动。
export const leftPanels = [
    { key: 'overview', title: '重点项目推进总览', extra: OverviewSelects, component: OverviewContent, autoHeight: true },
    { key: 'trend', title: '开工完工趋势', extra: YearPicker, component: TrendContent, fill: true, grow: 1.2 },
    { key: 'region', title: '区域占比', extra: RegionFilters, component: RegionContent, fill: true, grow: 1.2 }
]

export const rightPanels = [
    { key: 'progress', title: '项目进度监管', extra: ProgressExtra, component: ProgressContent, fill: true },
    { key: 'quality', title: '甬路品质', extra: QualityExtra, component: QualityContent, fill: true },
    { key: 'credit', title: '信用监管', extra: CreditExtra, component: CreditContent, fill: true }
]
