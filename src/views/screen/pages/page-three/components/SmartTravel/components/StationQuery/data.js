export const queryTabs = [
    { value: 'station', label: '场站查询' },
    { value: 'arrival', label: '公交车到站查询' }
]

export const typeOptions = [
    { label: '全部类型', value: '' },
    { label: '停车场', value: 'parking' },
    { label: '公交站', value: 'bus' },
    { label: '轨道站', value: 'rail' },
    { label: '公共自行车', value: 'bike' }
]

// 场站查询列表（设计稿示例数据）
export const stationRows = [
    { name: '天一广场停车场', typeLabel: '停车场', type: 'parking', district: '北仑' },
    { name: '东部新城停车场', typeLabel: '停车场', type: 'parking', district: '慈溪' },
    { name: '鼓楼停车场', typeLabel: '停车场', type: 'parking', district: '鄞州' },
    { name: '南站枢纽停车场', typeLabel: '停车场', type: 'parking', district: '奉化' },
    { name: '北仑港区停车场', typeLabel: '停车场', type: 'parking', district: '象山' },
    { name: '鄞州万达停车场', typeLabel: '停车场', type: 'parking', district: '北仑' },
    { name: '鄞州万达停车场', typeLabel: '停车场', type: 'parking', district: '北仑' },
    { name: '宁波站停车场', typeLabel: '停车场', type: 'parking', district: '海曙' },
    { name: '和义大道停车场', typeLabel: '停车场', type: 'parking', district: '海曙' },
    { name: '文化广场停车场', typeLabel: '停车场', type: 'parking', district: '鄞州' }
]
