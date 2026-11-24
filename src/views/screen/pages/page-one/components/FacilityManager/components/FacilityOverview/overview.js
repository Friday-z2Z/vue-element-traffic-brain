// 设施设备总览：顶部里程与两级占比数据

export const TOTAL_MILEAGE = 11486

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

// 里程分析：技术分级占比（路种）
export const mileageByRoute = [
    { name: '高速公路', value: 666, percent: '5.80', color: '#4b8cf5' },
    { name: '一级公路', value: 1138, percent: '10.95', color: '#22c7a5' },
    { name: '二级公路', value: 2034, percent: '17.71', color: '#f7a23c' },
    { name: '三级公路', value: 2879, percent: '25.07', color: '#7fb0f5' },
    { name: '四级公路', value: 4649, percent: '40.48', color: '#e94663' }
]

// 里程分析：行政分级占比
export const mileageByAdministrative = [
    { name: '国道', value: 1856, percent: '16.16', color: '#4b8cf5' },
    { name: '省道', value: 2468, percent: '21.49', color: '#22c7a5' },
    { name: '县道', value: 3215, percent: '27.99', color: '#f7a23c' },
    { name: '乡道', value: 2687, percent: '23.39', color: '#7fb0f5' },
    { name: '村道', value: 1260, percent: '10.97', color: '#e94663' }
]

// 区县道路里程占比
export const mileageByDistrict = [
    { name: '余姚', value: 666, percent: '5.80', color: '#4b8cf5' },
    { name: '慈溪', value: 1138, percent: '10.95', color: '#22c7a5' },
    { name: '宁海', value: 2034, percent: '17.71', color: '#f7a23c' },
    { name: '鄞州', value: 2879, percent: '25.07', color: '#7fb0f5' },
    { name: '奉化', value: 4649, percent: '40.48', color: '#8d7bf0' },
    { name: '海曙', value: 4649, percent: '40.48', color: '#e94663' },
    { name: '北仑', value: 4649, percent: '40.48', color: '#35b8c4' },
    { name: '镇海', value: 4649, percent: '40.48', color: '#5f7fd0' },
    { name: '江北', value: 4649, percent: '40.48', color: '#9fb6d8' },
    { name: '其他', value: 4649, percent: '40.48', color: '#b8c6da' }
]

// 统一走公共格式化工具（保留具名导出，引用方无需改动）
export { percentOf, formatNumber } from '@/views/screen/utils/format'
