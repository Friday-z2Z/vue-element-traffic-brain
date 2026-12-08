import { toNum, formatNumber } from '../../utils'

// 顶部 4 个主体统计卡（ScreenSegmenter 定制），数值由运力规模总览接口回填
export const topTabs = [
    { key: 'company', label: '企业', value: '0', unit: '家', icon: 'el-icon-office-building' },
    { key: 'vehicle', label: '车辆', value: '0', unit: '辆', icon: 'el-icon-truck' },
    { key: 'ship', label: '船舶', value: '0', unit: '艘', icon: 'el-icon-ship' },
    { key: 'staff', label: '从业人员', value: '0', unit: '人', icon: 'el-icon-user' }
]

// 顶部 tab 与接口 subjectType（统计主体）的映射
export const SUBJECT_TYPES = {
    company: 'enterprise',
    vehicle: 'vehicle',
    ship: 'ship',
    staff: 'practitioner'
}

// 业态展示顺序与颜色（接口业态明细按返回顺序渲染，颜色按序分配）
const formatColors = ['#2F6BFF', '#FF7A1A', '#70AAFF', '#2BC990', '#648FEA', '#11B7DA']
const categoryKeys = ['danger', 'network', 'port', 'ship', 'cold', 'normal']

// 接口未返回业态名称时的兜底文案，与各主体类型的展示顺序对应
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

// 组装业态环图数据（数据源：/v1/freight/capacity/industries 的 items）
function buildFormat(key, items) {
    const fallbackNames = categoryNamesByKey[key]
    return (items || []).map((item, index) => ({
        name: item.name || (fallbackNames && fallbackNames[index]) || `业态${index + 1}`,
        value: toNum(item.value),
        color: formatColors[index % formatColors.length],
        percent: String(toNum(item.share))
    }))
}

// 组装区县堆叠条数据（数据源：/v1/freight/capacity/districts 的 items）
// TODO 区县明细 industries 分布的 key 与展示业态的映射需字典确认；当前按业态名称、
// 兜底 categoryKeys 双重匹配，匹配不上的分项计 0
function buildDistricts(items, format) {
    return (items || []).map((item, itemIndex) => {
        const industries = item.industries || {}
        const total = toNum(item.value)
        const segments = format.map((entry, index) => {
            const raw = industries[entry.name] !== undefined ? industries[entry.name] : industries[categoryKeys[index]]
            return {
                key: categoryKeys[index],
                color: formatColors[index % formatColors.length],
                value: toNum(raw)
            }
        })
        return {
            name: item.name || `区县${itemIndex + 1}`,
            total,
            segments
        }
    })
}

// 顶部 tab 切换 → currentData 变化 → 业态环图与区县堆叠条同步刷新
// payload 结构：{ [tabKey]: { total, unit, industries: { items }, districts: { items } } }
export function buildTabData(payload) {
    return topTabs.reduce((result, tab) => {
        const subject = payload[tab.key] || {}
        const format = buildFormat(tab.key, subject.industriesItems)
        const categories = format.map((item, index) => ({
            key: categoryKeys[index],
            color: formatColors[index % formatColors.length],
            name: item.name
        }))
        result[tab.key] = {
            total: formatNumber(subject.total),
            unit: tab.unit,
            categoryLabel: centerLabels[tab.key],
            formatTitle: moduleTitles[tab.key].format,
            districtTitle: moduleTitles[tab.key].district,
            categories,
            format,
            districts: buildDistricts(subject.districtsItems, format)
        }
        return result
    }, {})
}
