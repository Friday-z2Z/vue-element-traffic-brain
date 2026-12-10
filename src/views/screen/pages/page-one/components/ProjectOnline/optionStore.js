import Vue from 'vue'
import { getRegions, getAllOrganizations, responseData } from '@/api/projectOnline'

// 公共地区不可用时仅作界面降级；接口恢复后所有下拉统一使用公共地区树。
const FALLBACK_REGIONS = [
    ['北仑', '北仑区'], ['宁海', '宁海县'], ['余姚', '余姚市'], ['慈溪', '慈溪市'],
    ['海曙', '海曙区'], ['镇海', '镇海区'], ['奉化', '奉化区'], ['象山', '象山县'],
    ['鄞州', '鄞州区'], ['前湾', '前湾新区']
]

export const shortRegionName = value => String(value || '')
    .replace('新区', '')
    .replace(/[市区县]$/, '')

const fallbackOptions = () => FALLBACK_REGIONS.map(([value, label]) => ({
    value,
    label,
    name: label,
    code: '',
    id: ''
}))

export const optionStore = Vue.observable({
    regions: [],
    regionOptions: fallbackOptions(),
    regionStatus: 'idle',
    regionError: '',
    organizations: [],
    organizationMap: {},
    organizationStatus: 'idle',
    organizationError: ''
})

let regionPromise = null
let organizationPromise = null

function collectRegions(data) {
    const result = []
    const seen = new Set()
    const append = item => {
        if (!item || !item.name) return
        const name = String(item.name)
        const value = shortRegionName(name)
        // 全市由下拉首项表达，不把市级根节点重复放进区县列表，但仍递归其子节点。
        const isRoot = (name === '宁波市' || name === '宁波') && (item.children || item.parentId == null)
        // 地区树可能返回同名不同 id 的重复地区（下拉按 value 作 key，重复会触发
        // duplicate key 告警并在列表更新时令 vdom patch 崩溃），故同时按短名去重。
        const key = String(item.id || item.code || name)
        if (!isRoot && !seen.has(key) && !seen.has(value)) {
            seen.add(key)
            seen.add(value)
            result.push({
                id: item.id == null ? '' : String(item.id),
                code: item.code || '',
                name,
                value,
                label: name,
                parentId: item.parentId,
                regionType: item.regionType || ''
            })
        }
        if (Array.isArray(item.children)) item.children.forEach(append)
    }
    ;(Array.isArray(data) ? data : []).forEach(append)
    return result
}

export function ensureRegions() {
    if (regionPromise) return regionPromise
    optionStore.regionStatus = 'loading'
    regionPromise = getRegions().then(response => {
        const regions = collectRegions(responseData(response))
        if (!regions.length) throw new Error('公共地区树未返回地区记录')
        optionStore.regions = regions
        optionStore.regionOptions = regions.map(item => ({
            value: item.value,
            label: item.name,
            name: item.name,
            code: item.code,
            id: item.id
        }))
        optionStore.regionStatus = 'api'
        optionStore.regionError = ''
        return regions
    }).catch(error => {
        optionStore.regionStatus = 'fallback'
        optionStore.regionError = error && error.message ? error.message : '公共地区树暂不可用'
        return optionStore.regions
    })
    return regionPromise
}

export function ensureOrganizations() {
    if (organizationPromise) return organizationPromise
    optionStore.organizationStatus = 'loading'
    organizationPromise = getAllOrganizations().then(result => {
        const map = result.list.reduce((items, item) => {
            if (item.id !== null && item.id !== undefined) items[String(item.id)] = item.name || item.recordCode || String(item.id)
            return items
        }, {})
        optionStore.organizations = result.list
        optionStore.organizationMap = map
        optionStore.organizationStatus = 'api'
        optionStore.organizationError = ''
        return map
    }).catch(error => {
        optionStore.organizationStatus = 'fallback'
        optionStore.organizationError = error && error.message ? error.message : '公共单位接口暂不可用'
        return optionStore.organizationMap
    })
    return organizationPromise
}

export function loadSharedOptions() {
    return Promise.all([ensureRegions(), ensureOrganizations()])
}

export function regionOptionsWithAll(allLabel = '全市') {
    return [{ label: allLabel, value: 'all', name: '', code: '' }].concat(optionStore.regionOptions)
}

export function fullRegionNames() {
    return optionStore.regionOptions.map(item => item.name || item.label)
}
