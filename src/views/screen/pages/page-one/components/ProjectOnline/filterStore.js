import Vue from 'vue'
import { projects } from './data/battleData'

// 全局共享：所在地 / 年份（影响所有面板）
export const YEAR = '2026' // 当前数据来自 2026年10月「挂图作战」表
export const YEARS = [YEAR] // 现仅 2026 年数据；后续补充年份在此扩展即可

export const filterState = new Vue({
    data: {
        year: YEAR,
        region: 'all', // 'all' 或具体区县名
        viewType: 'pie' // 区域占比图表类型：'pie' | 'bar'
    }
})

// 仅按所在地过滤（忽略类别/年份）：用于各面板胶囊上的分类计数，
// 使计数为各分类真实分布，且不会因本面板选中某类别而塌缩。
export function getRegionFiltered() {
    return projects.filter(p => filterState.region === 'all' || p.region === filterState.region)
}

// 按「所在地 + 指定类别」过滤；类别由【各个面板自行维护】，互不影响。
// 总览 / 项目进度监管 / 投资监管 使用此函数（随所在地联动，类别各自独立）。
export function filterBy(category) {
    const cat = category || 'all'
    return projects.filter(p => {
        if (filterState.region !== 'all' && p.region !== filterState.region) return false
        if (cat !== 'all' && p.category !== cat) return false
        return true
    })
}

// 仅按类别过滤（忽略所在地）：区域占比面板的饼图/明细是“分区县分布”，
// 不应被“所在地”筛选收窄成单一区县，故单独提供。
export function getCategoryFiltered(category) {
    const cat = category || 'all'
    return projects.filter(p => cat === 'all' || p.category === cat)
}
