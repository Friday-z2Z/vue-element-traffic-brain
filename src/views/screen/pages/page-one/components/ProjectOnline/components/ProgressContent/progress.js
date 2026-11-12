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

// ===== 弹窗「项目进度」数据 =====

// 筛选下拉（与「开工完工趋势」弹窗同一套 el-select 皮肤，靠 popper-class 命中）
export const stageOptions = ['全部阶段', '续建', '促开工', '促开工转在建']
export const regionOptions = ['全市', '宁波', '杭州', '温州', '绍兴', '嘉兴', '台州']
export const yearOptions = ['2026', '2025', '2024']

// 项目类别进度表：开工率 = 已开工 / 计划开工
export const categoryProgress = [
    { key: 'continued', label: '续建', total: 27, plan: 27, started: 27 },
    { key: 'starting', label: '促开工', total: 9, plan: 9, started: 0 },
    { key: 'toBuilding', label: '促开工转在建', total: 3, plan: 3, started: 3 }
]

// 重点项目清单（status: normal 正常 / lag 滞后 / watch 关注）
export const keyProjects = [
    { id: 1, name: '杭甬高速复线宁波段三期', category: '续建', progress: 66.5, status: 'normal' },
    { id: 2, name: 'G228国道海曙段工程（通途路-鄞县大道）二期工程', category: '续建', progress: 65, status: 'normal' },
    { id: 3, name: '梅山港口基础设施重点项目码头工程', category: '续建', progress: 45.5, status: 'normal' },
    { id: 4, name: 'S309荷梁线余姚段改建工程二期', category: '续建', progress: 0, status: 'lag' },
    { id: 5, name: '宁波舟山港北仑港区协和码头建设项目三期工程库区部分', category: '促开工转在建', progress: 19, status: 'normal' },
    { id: 6, name: 'G228慈溪南段（余慈大道历石线南至陈山余慈界段）', category: '促开工转在建', progress: 6, status: 'watch' }
]

// 状态文案
export const statusText = {
    normal: '正常',
    lag: '滞后',
    watch: '关注'
}
