// 大屏图表 option 原子配置：避免各组件重复写 tooltip / grid / 坐标轴。
export const CHART_THEME = 'purple-light'

export const tooltip = (overrides = {}) => ({
    trigger: 'axis',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderColor: '#b9d3f5',
    textStyle: { color: '#424f6a', fontSize: 12 },
    ...overrides
})

export const grid = (overrides = {}) => ({
    left: 8,
    right: 8,
    top: 24,
    bottom: 0,
    containLabel: true,
    ...overrides
})

export const axisLabel = (overrides = {}) => ({
    color: '#4a5b7d',
    fontSize: 11,
    ...overrides
})

export const axisLine = (color = '#a9c6ee') => ({
    lineStyle: { color }
})

export const splitLine = (color = 'rgba(150, 183, 232, 0.28)') => ({
    lineStyle: { color, type: 'dashed' }
})

export const categoryAxis = (data, overrides = {}) => ({
    type: 'category',
    data,
    axisLine: axisLine(),
    axisTick: { show: false },
    axisLabel: axisLabel(),
    ...overrides
})

export const valueAxis = (overrides = {}) => ({
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: axisLabel(),
    splitLine: splitLine(),
    ...overrides
})

// 折线 / 柱状图数值标签：大屏统一显示且字号 12px
export const valueLabel = (overrides = {}) => ({
    show: true,
    position: 'top',
    fontSize: 12,
    color: '#1b3a63',
    ...overrides
})

// 内置系列（bar / pictorialBar / line / pie 等）的原生入场动画：逐项错峰。
// custom 系列不走这里，它在 utils/bar3d 里用元素级 enterFrom / enterAnimation。
export const entryAnimation = (step = 40) => ({
    // pictorialBar 的 itemModel 必须显式开 animation，否则只有 duration/delay 不会生效
    animation: true,
    animationDuration: 700,
    animationEasing: 'cubicOut',
    animationDelay: index => 60 + index * step,
    // 更新动画同一节奏：pictorialBar 的入场动画是「从元素中心放大」，
    // 要柱体从基线长出来，需要先铺 0 值再更新为真实值，由下面的 update 配置驱动。
    animationDurationUpdate: 700,
    animationEasingUpdate: 'cubicOut',
    animationDelayUpdate: index => 60 + index * step
})
