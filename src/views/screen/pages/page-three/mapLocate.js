import Vue from 'vue'
import { mapService } from '@/utils/map'

export const SMART_MAP_GROUP = 'page-three-smart'

export const DISTRICT_CENTER = {
    海曙区: [121.551, 29.876],
    江北区: [121.562, 29.955],
    镇海区: [121.716, 29.958],
    北仑区: [121.836, 29.912],
    鄞州区: [121.632, 29.822],
    奉化区: [121.412, 29.664],
    余姚市: [121.156, 30.032],
    慈溪市: [121.272, 30.168],
    宁海县: [121.432, 29.288],
    象山县: [121.869, 29.478]
}

// 场站接口 type 对应交通场站图层。驾培、维修暂无坐标点位。
export const SMART_STATION_LAYER = {
    parking: 'parking',
    bus: 'stop',
    rail: 'rail',
    bike: 'bike'
}

const STATION_COLOR = {
    parking: '#22A06B',
    bus: '#2C87FF',
    rail: '#5561A3',
    bike: '#F97316'
}

export function districtFullName(name) {
    if (!name) return '海曙区'
    if (/[区市县]$/.test(name)) return name
    if (name === '余姚' || name === '慈溪') return `${name}市`
    if (name === '宁海' || name === '象山') return `${name}县`
    return `${name}区`
}

export function pointNear(district, index = 0, shift = 0) {
    const center = DISTRICT_CENTER[districtFullName(district)] || DISTRICT_CENTER['海曙区']
    const lng = +(center[0] + ((((index * 37 + shift * 13) % 80) - 40) * 0.0035)).toFixed(4)
    const lat = +(center[1] + ((((index * 53 + shift * 11) % 60) - 30) * 0.0028)).toFixed(4)
    return { lng, lat }
}

export function stationPoint(row, index = 0) {
    const lng = row.lng != null ? row.lng : row.longitude
    const lat = row.lat != null ? row.lat : row.latitude
    if (lng == null || lat == null || lng === '' || lat === '') return null
    return {
        code: `station-${row.name}-${row.district}-${row.id || index}`,
        name: row.name,
        lng: Number(lng),
        lat: Number(lat),
        stationType: row.type || '',
        color: STATION_COLOR[row.type] || '#2C87FF',
        iconShape: 'pin',
        tooltip: `<b>${row.name}</b><br/>${row.typeLabel || ''} · ${row.district || ''}`
    }
}

export function stationMapPoints(rows) {
    return (rows || []).map((row, index) => stationPoint(row, index)).filter(Boolean)
}

export async function locateOnMap(target) {
    if (!target || target.lng == null || target.lat == null) return
    try {
        await mapService.ready()
    } catch (e) {
        return
    }
    if (!mapService.map || !mapService.T) return
    const code = target.code || target.name
    const point = {
        code,
        name: target.name,
        lng: Number(target.lng),
        lat: Number(target.lat),
        color: target.color || '#2C87FF',
        iconShape: 'pin',
        tooltip: target.tooltip || `<b>${target.name}</b>`
    }
    const refs = mapService.poiRefs[SMART_MAP_GROUP] || {}
    if (!refs[code]) {
        mapService.addPoi(point, { iconSize: 28 }, SMART_MAP_GROUP)
    }
    mapService.highlightPoi(SMART_MAP_GROUP, code)
    const lnglat = new mapService.T.LngLat(point.lng, point.lat)
    if (typeof mapService.map.centerAndZoom === 'function') {
        mapService.map.centerAndZoom(lnglat, 13)
    } else {
        mapService.setCenter(point.lng, point.lat)
        mapService.setZoom(13)
    }
    const current = (mapService.poiRefs[SMART_MAP_GROUP] || {})[code]
    mapService.showPoiFloat(current ? current.point : point, { iconSize: 28, iconShape: 'pin' })
    if (!target.quiet && Vue.prototype.$message) {
        Vue.prototype.$message({
            message: `已在地图定位：${target.name}`,
            type: 'info',
            duration: 1600
        })
    }
}
