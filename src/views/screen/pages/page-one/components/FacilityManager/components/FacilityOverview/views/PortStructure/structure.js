// 港航 - 重点结构物视图数据
export { portTop5 } from '../PortMileage/portMileage'

// 重点结构物概览
export const structureOverview = [
    { key: 'bridge', value: '70', unit: '座', label: '跨航桥梁' },
    { key: 'limited', value: '49', unit: '座', label: '限制性桥梁', tone: 'orange' },
    { key: 'water', value: '26', unit: '处', label: '桥区水域' },
    { key: 'channel', value: '6', unit: '条', label: '通航水域' }
]

// 跨航桥梁按航道等级分布
export const bridgeGrades = [
    { name: '3000级海轮', value: 666, percent: '5.80', color: '#2b7cf3' },
    { name: '1000级海轮', value: 1138, percent: '10.95', color: '#22c7a5' },
    { name: '内河三级', value: 2034, percent: '17.71', color: '#f7a23c' },
    { name: '内河四级', value: 2879, percent: '25.07', color: '#7fb0f5' },
    { name: '内河五级', value: 4649, percent: '40.48', color: '#e94663' }
]

// 主要通航水域桥区一览
export const waterways = [
    { name: '杭甬运河（三级段）', grade: '内河三级', bridge: 23, limit: 12 },
    { name: '奉化江', grade: '内河五级', bridge: 19, limit: 14 },
    { name: '甬江', grade: '三级/海轮', bridge: 9, limit: 9 },
    { name: '五余线', grade: '内河六级', bridge: 8, limit: 8 }
]
