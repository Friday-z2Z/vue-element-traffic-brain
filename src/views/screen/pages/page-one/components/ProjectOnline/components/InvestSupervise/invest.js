// 投资监管详情面板数据（对应设计稿）
// 顶部页签：仅「投资监管」有完整内容，其余为占位（value 供 ScreenSegmenter 使用）
export const superviseTabs = [
    { value: 'invest', label: '投资监管' },
    { value: 'pre', label: '前期进度' },
    { value: 'advance', label: '项目推进' },
    { value: 'issue', label: '问题监测' }
]

// 投资情况汇总表
export const investSummary = [
    { key: 'year', label: '本年度', plan: 626, done: 170, rate: '62.6%' },
    { key: 'five', label: '十五五', plan: 6246, done: 1730, rate: '62.6%' }
]

// 行业筛选
export const industryOptions = ['全部行业', '公路', '市政', '水运', '铁路']

// 投资进度状态筛选
export const investStatusTabs = [
    { label: '全部', value: 'all' },
    { label: '正常', value: 'normal' },
    { label: '需关注', value: 'watch' }
]

// 每张卡片的投资指标（设计稿中各卡片数值一致）
const metrics = [
    { key: 'yearPlan', label: '年度计划', value: 53.0, color: '#3d7cf6' },
    { key: 'totalPlan', label: '累计计划', value: 27.0, color: '#22c7a5' },
    { key: 'totalDone', label: '累计实际', value: 34.4, color: '#22c7a5' },
    { key: 'monthPlan', label: '当月计划', value: 6.0, color: '#f5a623' },
    { key: 'monthDone', label: '当月实际', value: 7.38, color: '#ffc93c' }
]

// status: normal 正常 / watch 需关注 / lag 滞后（用于圆点配色与筛选）
export const investProjects = [
    { id: 1, name: '杭甬高速复线宁波段三期', tags: ['公路', '高速公路'], status: 'watch' },
    { id: 2, name: '甬台温高速公路改扩建工程北段', tags: ['公路', '高速公路'], status: 'normal' },
    { id: 3, name: '甬台温高速公路改扩建工程南段', tags: ['公路', '高速公路'], status: 'lag' },
    { id: 4, name: '甬舟高速复线好思房至戚家山段', tags: ['公路', '高速公路'], status: 'lag' },
    { id: 5, name: '六横公路大桥二期工程', tags: ['公路', '高速公路'], status: 'normal' },
    { id: 6, name: '象山湾疏港高速昆亭至梅山段', tags: ['公路', '高速公路'], status: 'watch' }
].map(item => ({ ...item, metrics }))
