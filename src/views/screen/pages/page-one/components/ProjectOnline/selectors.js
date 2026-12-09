import { REGION_COLORS } from './data/battleData'
import { optionStore } from './optionStore'

const FALLBACK_COLORS = ['#4b8bf5', '#22c7a5', '#f4a24a', '#7159e8', '#2ebed1', '#e35a72']
const regionOrder = bucket => {
    const shared = optionStore.regionOptions.map(item => item.value)
    return [...new Set(shared.concat(REGION_ORDER, Object.keys(bucket || {})))].filter(name => name && name !== '其他')
}

// 区县顺序：直接取 REGION_COLORS 的键顺序（对象键有序），与生成数据单一来源，避免两处维护漂移
export const REGION_ORDER = Object.keys(REGION_COLORS)

// 由任意项目列表聚合出各模块所需数据（与 data/battleData.js 生成逻辑一致，但可随筛选条件变化）
// 单次遍历分桶：regionBucket[地区][类别] 同时服务 regionData / regionDetails，避免对大数组反复 filter
export function aggregate(list) {
    const categoryTotals = { all: list.length, continued: 0, starting: 0, toBuilding: 0 }
    // 地区 × 类别 计数桶：key 为地区名，值为 { all, continued, starting, toBuilding }
    const bucket = {}
    const investSum = { yearPlan: 0, monthPlan: 0, monthActual: 0, cumPlan: 0, cumActual: 0 }
    const CATS = ['continued', 'starting', 'toBuilding']

    list.forEach(p => {
        if (categoryTotals[p.category] != null) categoryTotals[p.category] += 1
        const region = p.region
        if (!bucket[region]) bucket[region] = { all: 0, continued: 0, starting: 0, toBuilding: 0 }
        bucket[region].all += 1
        if (CATS.indexOf(p.category) !== -1) bucket[region][p.category] += 1

        investSum.yearPlan += p.yearPlan || 0
        if (p.category !== 'starting') {
            investSum.monthPlan += p.monthPlan || 0
            investSum.monthActual += p.monthActual || 0
            investSum.cumPlan += p.cumPlan || 0
            investSum.cumActual += p.cumActual || 0
        }
    })

    // 从分桶生成 regionData（按 REGION_ORDER 顺序、仅保留有值的地区）
    const regionData = {}
    const regionDetails = []
    const order = regionOrder(bucket)
    CATS.concat('all').forEach(cat => {
        regionData[cat] = order.filter(r => bucket[r] && bucket[r][cat]).map(r => ({
            name: r,
            value: bucket[r][cat],
            color: REGION_COLORS[r] || FALLBACK_COLORS[order.indexOf(r) % FALLBACK_COLORS.length]
        }))
    })
    order.forEach(r => {
        if (bucket[r] && bucket[r].all) {
            regionDetails.push({
                name: r,
                color: REGION_COLORS[r] || FALLBACK_COLORS[order.indexOf(r) % FALLBACK_COLORS.length],
                all: bucket[r].all,
                continued: bucket[r].continued,
                starting: bucket[r].starting,
                toBuilding: bucket[r].toBuilding
            })
        }
    })

    const invest = {
        yearPlanYi: +(investSum.yearPlan / 10000).toFixed(2),
        monthPlanYi: +(investSum.monthPlan / 10000).toFixed(2),
        monthActualYi: +(investSum.monthActual / 10000).toFixed(2),
        cumPlanYi: +(investSum.cumPlan / 10000).toFixed(2),
        cumActualYi: +(investSum.cumActual / 10000).toFixed(2),
        rate: investSum.cumPlan ? (investSum.cumActual / investSum.cumPlan * 100).toFixed(1) + '%' : '0.0%',
        annualRate: investSum.yearPlan ? (investSum.cumActual / investSum.yearPlan * 100).toFixed(1) + '%' : '0.0%'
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
