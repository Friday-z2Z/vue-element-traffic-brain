// 设施设备总览：页签配置与公共格式化工具
// 业务数据改为接口对接（见各视图），mock 数值已移除

// 顶部主切换：里程 / 设施设备 / 重点结构物
export const moduleTabs = [
    { label: '里程', value: 'mileage' },
    { label: '设施设备', value: 'facility' },
    { label: '重点结构物', value: 'structure' }
]

// 里程分析切换：技术分级 / 行政分级
export const routeLevelTabs = [
    { label: '技术分级', value: 'technical' },
    { label: '行政分级', value: 'administrative' }
]

// 统一走公共格式化工具（保留具名导出，引用方无需改动）
export { percentOf, formatNumber } from '@/views/screen/utils/format'
