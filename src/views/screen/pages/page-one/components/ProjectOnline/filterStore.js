import Vue from 'vue'
import { projects } from './data/battleData'
import { getCurrentYear } from '@/views/screen/utils/date'
import { getAllProjects } from '@/api/projectOnline'
import { adaptProject } from './project-adapter'

// 全局共享：所在地 / 年份（影响所有面板）；接口不可用时 projects 保持原型数据。
export const YEAR = getCurrentYear()
export const YEARS = [YEAR]

export const filterState = new Vue({
    data: {
        year: YEAR,
        region: 'all',
        viewType: 'pie',
        projects: projects.slice(),
        projectsLoading: false,
        dataStatus: 'fallback'
    }
})

const regionCache = new Map()
const comboCache = new Map()
const categoryCache = new Map()

function clearCache() {
    regionCache.clear()
    comboCache.clear()
    categoryCache.clear()
}

// 主面板与地图共用同一次项目查询；失败不覆盖当前原型数据，也不弹重复错误。
export async function loadProjects() {
    if (filterState.projectsLoading) return null
    filterState.projectsLoading = true
    try {
        const result = await getAllProjects({ year: filterState.year })
        const list = result.list.map((item, index) => adaptProject(item, index))
        filterState.projects = list
        filterState.dataStatus = 'api'
        clearCache()
        return list
    } catch (error) {
        filterState.dataStatus = 'fallback'
        return null
    } finally {
        filterState.projectsLoading = false
    }
}

export function getRegionFiltered() {
    const region = filterState.region
    if (!regionCache.has(region)) {
        regionCache.set(region, filterState.projects.filter(p => region === 'all' || p.region === region))
    }
    return regionCache.get(region)
}

export function filterBy(category) {
    const cat = category || 'all'
    const region = filterState.region
    const key = region + '|' + cat
    if (!comboCache.has(key)) {
        comboCache.set(key, filterState.projects.filter(p => {
            if (region !== 'all' && p.region !== region) return false
            if (cat !== 'all' && p.category !== cat) return false
            return true
        }))
    }
    return comboCache.get(key)
}

export function getCategoryFiltered(category) {
    const cat = category || 'all'
    if (!categoryCache.has(cat)) {
        categoryCache.set(cat, filterState.projects.filter(p => cat === 'all' || p.category === cat))
    }
    return categoryCache.get(cat)
}
