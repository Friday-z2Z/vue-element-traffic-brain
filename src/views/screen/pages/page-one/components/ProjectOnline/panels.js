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

// 工程在线左右两侧面板清单（对应设计稿位置，从上到下）；模板只按此配置渲染，新增面板无需改模板。
// 字段说明：
//   component  面板主体内容
//   extra      标题栏右侧操作区（下拉框、年份选择器等）
//   fill       为 true 时面板按 flex 撑满列高（ScreenPanel 的 is-fill）
//   grow       fill 时面板在列中的 flex-grow 权重，默认 1；内容多可加大以分到更多高度
//   autoHeight 为 true 时面板按内容自适应高度（ScreenPanel 的 is-auto），不参与列高分配、不被压缩
// 三者关系：autoHeight 与 fill 互斥；都不设则走 ScreenPanel 默认（按内容）。
export const leftPanels = [
    { key: 'overview', title: '重点项目推进总览', extra: OverviewSelects, component: OverviewContent, autoHeight: true },
    { key: 'trend', title: '开工完工趋势', extra: YearPicker, component: TrendContent, fill: true, grow: 1.2 },
    { key: 'region', title: '区域占比', extra: RegionFilters, component: RegionContent, fill: true, grow: 1.2 }
]

export const rightPanels = [
    { key: 'progress', title: '项目进度监管', extra: ProgressExtra, component: ProgressContent, fill: true },
    { key: 'quality', title: '甬路品质', extra: QualityExtra, component: QualityContent, fill: true },
    { key: 'credit', title: '信用监管', extra: CreditExtra, component: CreditContent, autoHeight: true }
]
