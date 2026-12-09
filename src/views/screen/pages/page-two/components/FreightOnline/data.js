import { toNum, formatNumberOrDash, hasValue, missText } from '../../utils'

// 顶部 4 个主体统计卡（ScreenSegmenter 定制），数值由运力规模总览接口回填；
// 初始展示 '-'，接口失败 / 无数据时保持 '-'
export const topTabs = [
    { key: 'company', label: '企业', value: '-', unit: '家', icon: 'el-icon-office-building' },
    { key: 'vehicle', label: '车辆', value: '-', unit: '辆', icon: 'el-icon-truck' },
    { key: 'ship', label: '船舶', value: '-', unit: '艘', icon: 'el-icon-ship' },
    { key: 'staff', label: '从业人员', value: '-', unit: '人', icon: 'el-icon-user' }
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
// value/percent 为图例展示文案（缺失 '-'）；rawValue 为图表绘制数值（缺失按 0）
function buildFormat(key, items) {
    return (items || []).map((item, index) => ({
        name: missText(item.name),
        value: hasValue(item.value) ? toNum(item.value) : '-',
        rawValue: toNum(item.value),
        color: formatColors[index % formatColors.length],
        percent: hasValue(item.share) ? `${toNum(item.share)}%` : '-'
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
            name: missText(item.name),
            total,
            totalText: hasValue(item.value) ? total : '-',
            segments
        }
    })
}

// 顶部 tab 切换 → currentData 变化 → 业态环图与区县堆叠条同步刷新
// payload 结构：{ [tabKey]: { total, industries: { items }, districts: { items } } }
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
            total: formatNumberOrDash(subject.total),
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
