import Vue from 'vue'
import { projects } from './data/battleData'
import { getCurrentYear } from '@/views/screen/utils/date'

// 全局共享：所在地 / 年份（影响所有面板）
export const YEAR = getCurrentYear()
export const YEARS = [YEAR] // 现仅 2026 年数据；后续补充年份在此扩展即可

export const filterState = new Vue({
    data: {
        year: YEAR,
        region: 'all', // 'all' 或具体区县名
        viewType: 'pie' // 区域占比图表类型：'pie' | 'bar'
    }
})

// projects 是静态常量，过滤结果可按 (region, category) 记忆化，避免多面板重复遍历大数组
const regionCache = new Map()
const comboCache = new Map()
const categoryCache = new Map()

// 仅按所在地过滤（忽略类别/年份）：用于各面板胶囊上的分类计数，
// 使计数为各分类真实分布，且不会因本面板选中某类别而塌缩。
export function getRegionFiltered() {
    const region = filterState.region
    if (!regionCache.has(region)) {
        regionCache.set(region, projects.filter(p => region === 'all' || p.region === region))
    }
    return regionCache.get(region)
}

// 按「所在地 + 指定类别」过滤；类别由【各个面板自行维护】，互不影响。
// 总览 / 项目进度监管 / 投资监管 使用此函数（随所在地联动，类别各自独立）。
export function filterBy(category) {
    const cat = category || 'all'
    const region = filterState.region
    const key = region + '|' + cat
    if (!comboCache.has(key)) {
        comboCache.set(key, projects.filter(p => {
            if (region !== 'all' && p.region !== region) return false
            if (cat !== 'all' && p.category !== cat) return false
            return true
        }))
    }
    return comboCache.get(key)
}

// 仅按类别过滤（忽略所在地）：区域占比面板的饼图/明细是“分区县分布”，
// 不应被“所在地”筛选收窄成单一区县，故单独提供。
export function getCategoryFiltered(category) {
    const cat = category || 'all'
    if (!categoryCache.has(cat)) {
        categoryCache.set(cat, projects.filter(p => cat === 'all' || p.category === cat))
    }
    return categoryCache.get(cat)
}
