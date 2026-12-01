// 顶部 4 个统计卡（ScreenSegmenter 定制）
export const topTabs = [
    { key: 'company', label: '企业', value: '3,958', unit: '家', icon: 'el-icon-office-building' },
    { key: 'vehicle', label: '车辆', value: '86,429', unit: '辆', icon: 'el-icon-truck' },
    { key: 'ship', label: '船舶', value: '512', unit: '艘', icon: 'el-icon-ship' },
    { key: 'staff', label: '从业人员', value: '152,300', unit: '人', icon: 'el-icon-user' }
]

// 业态名称与颜色（6 项，顺序对应下方各 tab 的 formatValues）
const formatColors = ['#2F6BFF', '#FF7A1A', '#70AAFF', '#2BC990', '#648FEA', '#11B7DA']
const categoryKeys = ['danger', 'network', 'port', 'ship', 'cold', 'normal']

// 不同对象类型的专属文案，避免简单在词尾拼接统一后缀
const categoryNamesByKey = {
    company: ['危险运输企业', '网络货运平台', '涉港集卡企业', '货运船舶企业', '冷链运输企业', '普通货运企业'],
    vehicle: ['危险品运输车', '网络货运车辆', '集卡牵引车', '多式联运车辆', '冷链运输车', '普货运输车'],
    ship: ['危险品运输船', '网络货运船舶', '集装箱船', '货运船舶', '冷链运输船', '普通货船'],
    staff: ['危货驾驶员', '网络货运从业人员', '集卡驾驶员', '船舶驾驶员', '冷链运输员', '普货驾驶员']
}

const moduleTitles = {
    company: { format: '企业业态分析', district: '区县市企业分布' },
    vehicle: { format: '车辆结构分析', district: '区县市车辆分布' },
    ship: { format: '船舶结构分析', district: '区县市船舶分布' },
    staff: { format: '从业人员结构分析', district: '区县市人员分布' }
}

const centerLabels = {
    company: '在册企业',
    vehicle: '在册车辆',
    ship: '在册船舶',
    staff: '从业人员'
}

const getFormatNames = key => categoryNamesByKey[key]
const getDistrictCategories = key => categoryKeys.map((item, index) => ({
    key: item,
    color: formatColors[index],
    name: categoryNamesByKey[key][index]
}))

// 各 tab 的业态数值；percent 为设计稿标注，环形图按 value 自动算占比
const formatValues = {
    company: { values: [800, 800, 800, 300, 1000, 800], percents: ['7.7', '30.7', '0.1', '4.6', '54.5', '2.4'] },
    vehicle: { values: [6200, 15000, 800, 4200, 52000, 8229], percents: ['7.2', '17.4', '0.9', '4.9', '60.2', '9.4'] },
    ship: { values: [12, 48, 6, 35, 86, 325], percents: ['2.3', '9.4', '1.2', '6.8', '16.8', '63.5'] },
    staff: { values: [12500, 26000, 800, 5200, 86000, 21800], percents: ['8.2', '17.1', '0.5', '3.4', '56.5', '14.3'] }
}

const districtNames = ['鄞州区', '北仑区', '慈溪市', '海曙区', '江北区', '镇海区']

// 各 tab 的区县总数与类别占比
const districtConfig = {
    company: {
        totals: [97, 92, 73, 67, 67, 43],
        shares: { danger: 0.4, network: 0.04, port: 0.18, ship: 0.12, cold: 0.04, normal: 0.22 }
    },
    vehicle: {
        totals: [21000, 18600, 13200, 11800, 10500, 8300],
        shares: { danger: 0.12, network: 0.02, port: 0.26, ship: 0.1, cold: 0.06, normal: 0.44 }
    },
    ship: {
        totals: [128, 106, 78, 64, 55, 41],
        shares: { danger: 0.04, network: 0.01, port: 0.12, ship: 0.52, cold: 0.08, normal: 0.23 }
    },
    staff: {
        totals: [38000, 33500, 24800, 22000, 19500, 16000],
        shares: { danger: 0.09, network: 0.03, port: 0.2, ship: 0.11, cold: 0.05, normal: 0.52 }
    }
}

const buildFormat = (key) => {
    const { values, percents } = formatValues[key]
    const names = getFormatNames(key)
    return values.map((value, index) => ({
        name: names[index],
        value,
        color: formatColors[index],
        percent: percents[index]
    }))
}

const buildDistricts = (key) => {
    const { totals, shares } = districtConfig[key]
    const categories = getDistrictCategories(key)
    return districtNames.map((name, index) => {
        const total = totals[index]
        const segments = categories.map(category => ({
            key: category.key,
            color: category.color,
            value: Math.round(total * shares[category.key])
        }))
        // 四舍五入补齐到该区县总数
        const sum = segments.reduce((acc, item) => acc + item.value, 0)
        const largest = segments.reduce((max, item) => item.value > max.value ? item : max, segments[0])
        largest.value += total - sum
        // 首段太短时保底，避免圆角被压掉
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

// 顶部 tab 切换 → currentData 变化 → 业态环图与区县堆叠条同步刷新
export const tabData = topTabs.reduce((result, tab) => {
    result[tab.key] = {
        total: tab.key === 'company' ? '4,054' : tab.value,
        unit: tab.unit,
        categoryLabel: centerLabels[tab.key],
        formatTitle: moduleTitles[tab.key].format,
        districtTitle: moduleTitles[tab.key].district,
        categories: getDistrictCategories(tab.key),
        format: buildFormat(tab.key),
        districts: buildDistricts(tab.key)
    }
    return result
}, {})
