export const topTabs = [
    { key: 'staff', label: '从业人员', value: '7,600', unit: '人', icon: 'el-icon-user' },
    { key: 'vehicle', label: '备案车辆', value: '6,000', unit: '辆', icon: 'el-icon-truck' },
    { key: 'company', label: '营运公司', value: '37', unit: '个', icon: 'el-icon-office-building' },
    { key: 'line', label: '线路数', value: '1,349', unit: '条', icon: 'el-icon-guide' }
]

const formatNames = ['轨道', '公交车', '巡游出租车', '网约出租车', '单车', '电单车', '公共自行车', '班车', '包车']
const formatColors = ['#1E4F8F', '#2D87FF', '#FF8A3D', '#7FA9F5', '#2FBF9B', '#1EB57A', '#9DB4D6', '#4B93F5', '#7FB2FF']

const formatValues = {
    staff: [800, 800, 800, 800, 300, 500, 800, 1000, 1000],
    vehicle: [632, 632, 632, 632, 237, 395, 632, 790, 790],
    company: [4, 5, 4, 3, 2, 2, 4, 6, 7],
    line: [142, 150, 140, 145, 60, 80, 140, 246, 246]
}

const districtNames = ['海曙区', '鄞州区', '慈溪市', '余姚市', '北仑区', '镇海区', '奉化区', '宁海县', '江北区', '象山县']

const districtValues = {
    staff: [237, 284, 99, 83, 128, 59, 53, 47, 55, 36],
    vehicle: [187, 224, 78, 66, 101, 47, 42, 37, 43, 28],
    company: [9, 14, 3, 2, 5, 1, 1, 1, 1, 0],
    line: [285, 360, 126, 105, 165, 75, 66, 60, 69, 45]
}

export const districtCategories = [
    { key: 'rail', name: '轨道交通', color: '#1E3A5F' },
    { key: 'bus', name: '城市公交', color: '#2D87FF' },
    { key: 'taxi', name: '巡游出租车', color: '#2FBF9B' },
    { key: 'online', name: '网约出租车', color: '#FF7A5C' },
    { key: 'ship', name: '客运船舶', color: '#22C6F0' },
    { key: 'coach', name: '两客车', color: '#7C5CFF' },
    { key: 'bike', name: '互联网租赁自行车(电动车)', color: '#8A5CF6' }
]

const districtShares = {
    staff: { rail: 0.12, bus: 0.18, taxi: 0.1, online: 0.09, ship: 0.06, coach: 0.25, bike: 0.2 },
    vehicle: { rail: 0.15, bus: 0.2, taxi: 0.08, online: 0.07, ship: 0.05, coach: 0.25, bike: 0.2 },
    company: { rail: 0.1, bus: 0.2, taxi: 0.1, online: 0.1, ship: 0.05, coach: 0.25, bike: 0.2 },
    line: { rail: 0.1, bus: 0.4, taxi: 0.08, online: 0.07, ship: 0.05, coach: 0.2, bike: 0.1 }
}

const buildFormat = (key) => {
    const values = formatValues[key]
    const total = values.reduce((sum, value) => sum + value, 0)
    return values.map((value, index) => ({
        name: formatNames[index],
        value,
        color: formatColors[index],
        percent: total ? ((value / total) * 100).toFixed(1) : '0.0'
    }))
}

const buildDistricts = (key) => {
    const shares = districtShares[key]
    return districtNames.map((name, index) => {
        const total = districtValues[key][index]
        const segments = districtCategories.map(category => ({
            key: category.key,
            color: category.color,
            value: Math.round(total * shares[category.key])
        }))

        // 四舍五入后把总和补齐到该区县总数
        const sum = segments.reduce((acc, item) => acc + item.value, 0)
        const largest = segments.reduce((max, item) => item.value > max.value ? item : max, segments[0])
        largest.value += total - sum

        // 首段太短时圆角会被 ECharts 压没，给首段留最小宽度，从最大段扣回
        if (total >= 8 && segments[0].value < 8) {
            const need = 8 - segments[0].value
            const donor = segments.slice(1).reduce((max, item) => item.value > max.value ? item : max, segments[1])
            const actual = Math.min(need, donor.value)
            segments[0].value += actual
            donor.value -= actual
        }

        return { name, total, segments }
    })
}

const tabMeta = {
    staff: { total: '7,600', unit: '人' },
    vehicle: { total: '6,000', unit: '辆' },
    company: { total: '37', unit: '个' },
    line: { total: '1,349', unit: '条' }
}

export const tabData = Object.keys(tabMeta).reduce((result, key) => {
    result[key] = {
        ...tabMeta[key],
        format: buildFormat(key),
        districts: buildDistricts(key)
    }
    return result
}, {})
