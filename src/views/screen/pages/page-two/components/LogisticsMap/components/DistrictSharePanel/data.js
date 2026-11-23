export const shareTabs = [
    { key: 'all', label: '全部' },
    { key: 'road', label: '公路' },
    { key: 'water', label: '水路' },
    { key: 'rail', label: '铁路' },
    { key: 'air', label: '民航' },
    { key: 'postal', label: '邮政' }
]

const palette = [
    '#2f7cf3',
    '#00c48c',
    '#ff9a2e',
    '#6aa5f5',
    '#ef4b5b',
    '#2f6a75',
    '#3f7fe0',
    '#7f9be8',
    '#9b6fe8',
    '#35c8c8'
]

const names = ['余姚', '慈溪', '宁海', '鄞州', '奉化', '海曙', '北仑', '镇海', '江北', '其他']

// 全部：展示值与占比按设计稿，chartValue 用于让 3D 环图的扇区比例接近设计稿
const allItems = [
    { name: '余姚', value: '666', percent: '5.80%', chartValue: 22 },
    { name: '慈溪', value: '1,138', percent: '10.95%', chartValue: 18 },
    { name: '宁海', value: '2,034', percent: '17.71%', chartValue: 13 },
    { name: '鄞州', value: '2,879', percent: '25.07%', chartValue: 11 },
    { name: '奉化', value: '4,649', percent: '40.48%', chartValue: 8 },
    { name: '海曙', value: '4,649', percent: '40.48%', chartValue: 7 },
    { name: '北仑', value: '4,649', percent: '40.48%', chartValue: 6 },
    { name: '镇海', value: '4,649', percent: '40.48%', chartValue: 5 },
    { name: '江北', value: '4,649', percent: '40.48%', chartValue: 4 },
    { name: '其他', value: '4,649', percent: '40.48%', chartValue: 6 }
].map((item, index) => ({ ...item, color: palette[index] }))

const baseValues = [666, 1138, 2034, 2879, 1649, 1249, 949, 749, 549, 349]

function buildItems(multiplier) {
    const values = baseValues.map(value => Math.round(value * multiplier))
    const total = values.reduce((sum, value) => sum + value, 0)
    return names.map((name, index) => ({
        name,
        value: values[index].toLocaleString(),
        percent: `${((values[index] / total) * 100).toFixed(2)}%`,
        chartValue: values[index],
        color: palette[index]
    }))
}

export const shareData = {
    all: { total: 168, unit: '场站', items: allItems },
    road: { total: 96, unit: '场站', items: buildItems(0.62) },
    water: { total: 27, unit: '场站', items: buildItems(0.18) },
    rail: { total: 18, unit: '场站', items: buildItems(0.11) },
    air: { total: 9, unit: '场站', items: buildItems(0.06) },
    postal: { total: 18, unit: '场站', items: buildItems(0.12) }
}
