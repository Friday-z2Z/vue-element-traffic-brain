// 公路 - 设施设备视图数据

// 设备概览（本年度累计）
export const deviceOverview = [
    { key: 'type', value: '9', unit: '类', label: '设备类型' },
    { key: 'total', value: '10,165', unit: '处', label: '设备总量' },
    { key: 'network', value: '4,165', unit: '处', label: '联网设备' },
    { key: 'offline', value: '45', unit: '处', label: '离线设备', tone: 'orange' }
]

// 在线率与状态
export const onlineRate = '98.9'
export const onlinePie = [
    { name: '在线', value: 100, color: '#4b8cf5' }
]
export const onlineStates = [
    { key: 'normal', label: '正常', count: 4, value: 3357, percent: '80.6', color: '#22c7a5', width: 80.6 },
    { key: 'focus', label: '关注', count: 3, value: 496, percent: '11.9', color: '#f5a623', width: 11.9 },
    { key: 'offline', label: '离线', count: 1, value: 312, percent: '7.5', color: '#e94663', width: 7.5 }
]

// 设备分布（按区县/市）
export const deviceDistribution = [
    { name: '余姚', value: 652, percent: '99.2', width: 90 },
    { name: '慈溪', value: 604, percent: '98.6', width: 84 },
    { name: '鄞州', value: 512, percent: '99.0', width: 70 },
    { name: '宁海', value: 496, percent: '98.9', width: 68 },
    { name: '象山', value: 438, percent: '98.4', width: 60 },
    { name: '奉化', value: 398, percent: '98.8', width: 55 },
    { name: '海曙', value: 386, percent: '99.7', width: 53 },
    { name: '北仑', value: 322, percent: '98.8', width: 44 },
    { name: '镇海', value: 218, percent: '99.1', width: 30 },
    { name: '江北', value: 139, percent: '98.1', width: 19 }
]
