import OverviewSelects from './components/OverviewSelects'

// 工程在线左右两侧面板清单（对应设计稿位置，从上到下）
// component：面板主体内容；extra：标题栏右侧操作区（如筛选下拉框）
// 后续逐个补内容时，给对应项加上组件即可，模板无需改动。
export const leftPanels = [
    { key: 'overview', title: '重点项目推进总览', extra: OverviewSelects },
    { key: 'trend', title: '开工完工趋势' },
    { key: 'region', title: '区域占比' }
]

export const rightPanels = [
    { key: 'progress', title: '项目进度监管' },
    { key: 'quality', title: '甬路品质' },
    { key: 'credit', title: '信用监管' }
]
