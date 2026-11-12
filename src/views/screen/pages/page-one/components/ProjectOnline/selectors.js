import { REGION_COLORS } from './data/battleData'

// 区县顺序（与 battleData 生成逻辑保持一致；末尾“其他”仅兜底）
export const REGION_ORDER = ['北仑', '宁海', '余姚', '慈溪', '海曙', '镇海', '象山', '奉化', '前湾', '鄞州', '江北', '其他']

// 由任意项目列表聚合出各模块所需数据（与 data/battleData.js 生成逻辑一致，但可随筛选条件变化）
export function aggregate(list) {
    const categoryTotals = { all: list.length, continued: 0, starting: 0, toBuilding: 0 }
    list.forEach(p => {
        if (categoryTotals[p.category] != null) categoryTotals[p.category] += 1
    })

    const breakdown = cat => {
        const m = {}
        list.forEach(p => {
            if (cat === 'all' || p.category === cat) m[p.region] = (m[p.region] || 0) + 1
        })
        return REGION_ORDER.filter(r => m[r]).map(r => ({ name: r, value: m[r], color: REGION_COLORS[r] }))
    }
    const regionData = {
        all: breakdown('all'),
        continued: breakdown('continued'),
        starting: breakdown('starting'),
        toBuilding: breakdown('toBuilding')
    }
    const regionDetails = REGION_ORDER.filter(r => regionData.all.find(x => x.name === r)).map(r => ({
        name: r,
        color: REGION_COLORS[r],
        all: list.filter(p => p.region === r).length,
        continued: list.filter(p => p.region === r && p.category === 'continued').length,
        starting: list.filter(p => p.region === r && p.category === 'starting').length,
        toBuilding: list.filter(p => p.region === r && p.category === 'toBuilding').length
    }))

    const constr = list.filter(p => p.category !== 'starting')
    const sum = (arr, k) => arr.reduce((s, p) => s + (p[k] || 0), 0)
    const invest = {
        yearPlanYi: +(sum(list, 'yearPlan') / 10000).toFixed(2),
        monthPlanYi: +(sum(constr, 'monthPlan') / 10000).toFixed(2),
        monthActualYi: +(sum(constr, 'monthActual') / 10000).toFixed(2),
        cumPlanYi: +(sum(constr, 'cumPlan') / 10000).toFixed(2),
        cumActualYi: +(sum(constr, 'cumActual') / 10000).toFixed(2),
        rate: sum(constr, 'cumPlan') ? (sum(constr, 'cumActual') / sum(constr, 'cumPlan') * 100).toFixed(1) + '%' : '0.0%'
    }
    const overview = {
        project: {
            total: list.length,
            started: categoryTotals.continued + categoryTotals.toBuilding,
            preStart: categoryTotals.starting,
            rate: list.length ? ((categoryTotals.continued + categoryTotals.toBuilding) / list.length * 100).toFixed(1) + '%' : '0.0%'
        },
        invest
    }
    return { categoryTotals, regionData, regionDetails, overview }
}

// 续建 / 促开工 / 促开工转在建 切换胶囊（带实时计数）
export function categoryOptions(totals) {
    return [
        { label: '全部项目', value: 'all', count: totals.all },
        { label: '续建', value: 'continued', count: totals.continued },
        { label: '促开工', value: 'starting', count: totals.starting },
        { label: '促开工转在建', value: 'toBuilding', count: totals.toBuilding }
    ]
}

// 所在地下拉框选项
export const regionOptions = [{ label: '全市', value: 'all' }].concat(
    REGION_ORDER.filter(r => r !== '其他').map(r => ({ label: r, value: r }))
)
