// 项目进度监管（对应设计稿）
// 顶部两个统计卡：全部项目 / 已开工
export const stats = [
    { key: 'total', label: '全部项目', value: 39, unit: '个' },
    { key: 'started', label: '已开工', value: 30, unit: '个' }
]

// 中部伪3D 柱：续建 / 促开工 / 促开工转在建
export const bars = [
    { key: 'continued', label: '续建', value: 27, color: '#4b8bf5' },
    { key: 'starting', label: '促开工', value: 9, color: '#f4a24a' },
    { key: 'toBuilding', label: '促开工转在建', value: 3, color: '#22c7a5' }
]

// 底部推进条：正常推进 / 滞后（二者之和 = 全部项目 39）
export const status = [
    { key: 'normal', label: '正常推进', value: 33, type: 'normal' },
    { key: 'lag', label: '滞后', value: 6, type: 'lag' }
]

// 标题栏右侧：滞后项目数
export const lagCount = 6
