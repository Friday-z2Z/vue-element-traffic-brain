// 工程在线左右两侧面板清单（对应设计稿位置，从上到下）
// 布局阶段只声明标题；后续逐个补内容时，给对应项加上 component 即可，
// 组件会作为 ScreenPanel 的默认插槽内容自动挂载。
export const leftPanels = [
    { key: 'overview', title: '重点项目推进总览' },
    { key: 'trend', title: '开工完工趋势' },
    { key: 'region', title: '区域占比' }
]

export const rightPanels = [
    { key: 'progress', title: '项目进度监管' },
    { key: 'quality', title: '甬路品质' },
    { key: 'credit', title: '信用监管' }
]
