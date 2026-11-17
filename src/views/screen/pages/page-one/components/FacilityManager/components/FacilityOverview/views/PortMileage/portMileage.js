// 港航 - 里程视图数据

// 水路港航里程概览
export const portOverview = [
    { key: 'total', value: '1,247', unit: 'km', label: '航道总里程' },
    { key: 'upper', value: '462', unit: 'km', label: '三级及以上' },
    { key: 'lower', value: '785', unit: 'km', label: '四级及以下' }
]

// 航道等级里程分布
export const channelGrades = [
    { name: '一级航道', value: 0, percent: '0.0', color: '#2b7cf3' },
    { name: '二级航道', value: 85, percent: '6.8', color: '#3d8bf5' },
    { name: '三级航道', value: 377, percent: '30.2', color: '#519cf8' },
    { name: '四级航道', value: 356, percent: '28.5', color: '#6aaeff' },
    { name: '五级航道', value: 214, percent: '17.2', color: '#7fbaff' },
    { name: '六级航道', value: 105, percent: '8.4', color: '#96c6ff' },
    { name: '七级航道', value: 48, percent: '3.8', color: '#aed3ff' },
    { name: '等外航道', value: 62, percent: '5.0', color: '#c2dfff' }
]

// 行政区划里程分布 TOP5
export const portTop5 = [
    { name: '北仑区', value: 312, width: 100, tone: 'orange' },
    { name: '鄞州区', value: 268, width: 100, tone: 'gray' },
    { name: '镇海区', value: 215, width: 100, tone: 'coral' },
    { name: '慈溪市', value: 198, width: 46, tone: 'blue' },
    { name: '奉化区', value: 162, width: 40, tone: 'blue' }
]
