import { mapService } from '@/utils/map'
import { busStationPoints, busVehiclePoints, coachVehiclePoints } from './travel/topic'

const LEGEND_GROUP = 'page-three-legend'
const POI_ICON_SIZE = 28
const CLUSTER_ICON_SIZE = 36
const CLUSTER_GRID_SIZE = 60
const MAX_CLUSTER_ZOOM = 15

const BASE_LOCATIONS = [
    { name: '天一广场', lng: 121.550, lat: 29.875 },
    { name: '宁波站', lng: 121.548, lat: 29.858 },
    { name: '鼓楼', lng: 121.552, lat: 29.880 },
    { name: '和义大道', lng: 121.555, lat: 29.878 },
    { name: '鄞州万达', lng: 121.631, lat: 29.820 },
    { name: '东部新城', lng: 121.640, lat: 29.870 },
    { name: '北仑港区', lng: 121.835, lat: 29.910 },
    { name: '招宝山', lng: 121.715, lat: 29.955 },
    { name: '慈溪客运中心', lng: 121.272, lat: 30.168 },
    { name: '奉化', lng: 121.412, lat: 29.664 }
]

export const BUS_POIS = BASE_LOCATIONS.map((loc, index) => ({
    code: `bus-vehicle-${index}`,
    name: `${loc.name}公交站`,
    lng: loc.lng,
    lat: loc.lat
}))

// 从公交点位之后开始取号，每组使用独立轮次偏移，避免不同勾选项落到同一坐标
let poiCursor = BUS_POIS.length
function makePois(key, suffix, count) {
    const result = []
    for (let index = 0; index < count; index++) {
        const seq = poiCursor++
        const base = BASE_LOCATIONS[seq % BASE_LOCATIONS.length]
        const round = Math.floor(seq / BASE_LOCATIONS.length)
        result.push({
            code: `${key}-${index}`,
            name: `${base.name}${suffix}`,
            lng: +(base.lng + round * 0.08 + (seq % 3) * 0.004).toFixed(4),
            lat: +(base.lat + round * 0.06 + (seq % 2) * 0.003).toFixed(4)
        })
    }
    return result
}

// 每个勾选项对应的点位；公交车保持 10 个点位
const POIS_BY_GROUP = {
    'bus-vehicle': BUS_POIS,
    'bus-station': makePois('bus-station', '公交站点', 5, 1),
    'rail-station': makePois('rail-station', '轨道站', 5, 0),
    'rail-line': makePois('rail-line', '轨道线', 4, 2),
    'cruise-taxi': makePois('cruise-taxi', '巡游出租车', 4, 3),
    'online-taxi': makePois('online-taxi', '网约车', 4, 4),
    bike: [],
    'e-bike': [],
    'public-bike': makePois('public-bike', '公共自行车', 4, 7),
    shuttle: makePois('shuttle', '班车点', 4, 8),
    chartered: makePois('chartered', '包车点', 4, 9),
    ship: makePois('ship', '客运船', 4, 0),
    'ship-ferry': makePois('ship-ferry', '客运渡船', 4, 0),
    'ship-ais': makePois('ship-ais', 'AIS船舶', 4, 2),
    'ship-line': makePois('ship-line', '客运航线', 4, 4)
}

// 只展示有明确车型和有效坐标的客运车辆。示例资产不能作为实际运营位置。
export function setBikePoints(rows) {
    POIS_BY_GROUP.bike = []
    POIS_BY_GROUP['e-bike'] = []
    rows.forEach(row => {
        if (row.assetType !== 'bike' || /^DEMO-/i.test(row.recordCode || '')) return
        const type = { bike: 'bike', 单车: 'bike', electricBike: 'e-bike', 电单车: 'e-bike' }[row.vehicleType]
        const lng = Number(row.longitude)
        const lat = Number(row.latitude)
        if (!type || !lng || !lat || Math.abs(lng) > 180 || Math.abs(lat) > 90) return
        POIS_BY_GROUP[type].push({ code: row.id, name: row.registrationNo || row.name || '-', lng, lat, record: row })
    })
    return POIS_BY_GROUP.bike.length + POIS_BY_GROUP['e-bike'].length
}

// 公共自行车点位：悬浮时在点位上方展示桩位数
POIS_BY_GROUP['public-bike'].forEach((point, index) => {
    const slots = 12 + index * 3
    point.slots = slots
    point.tooltipClass = 'map-poi-tooltip--mini'
    point.tooltip = `<div class="map-mini-tip__row"><span>桩位数</span><b>${slots}个</b></div>`
})

// 图例勾选项 → 点位分组；平铺模式父项代表整类，树模式子节点各自控制
export const LEGEND_GROUP_MAP = {
    rail: ['rail-station', 'rail-line'],
    'rail-station': ['rail-station'],
    'rail-line': ['rail-line'],
    bus: ['bus-vehicle'],
    'bus-vehicle': ['bus-vehicle'],
    'bus-station': ['bus-station'],
    'cruise-taxi': ['cruise-taxi'],
    'online-taxi': ['online-taxi'],
    'shared-bike': ['bike', 'e-bike'],
    bike: ['bike'],
    'e-bike': ['e-bike'],
    'public-bike': ['public-bike'],
    coach: ['shuttle', 'chartered'],
    shuttle: ['shuttle'],
    chartered: ['chartered'],
    ship: ['ship'],
    'ship-ferry': ['ship-ferry'],
    'ship-ais': ['ship-ais'],
    'ship-line': ['ship-line']
}

// 每个点位分组的颜色和图形图标，保证各勾选项图标可区分
const ICON_STYLE = {
    'bus-vehicle': { color: '#2D87FF', shape: 'bus' },
    'bus-station': { color: '#2D87FF', shape: 'station' },
    'rail-station': { color: '#1E3A5F', shape: 'rail' },
    'rail-line': { color: '#1E3A5F', shape: 'rail-line' },
    'cruise-taxi': { color: '#FF8A3D', shape: 'taxi' },
    'online-taxi': { color: '#7FA9F5', shape: 'taxi-app' },
    bike: { color: '#2FBF9B', shape: 'bike' },
    'e-bike': { color: '#2FBF9B', shape: 'e-bike' },
    'public-bike': { color: '#9DB4D6', shape: 'bike' },
    shuttle: { color: '#4B93F5', shape: 'bus' },
    chartered: { color: '#4B93F5', shape: 'bus' },
    ship: { color: '#22C6F0', shape: 'ship' },
    'ship-ferry': { color: '#2D87FF', shape: 'ship' },
    'ship-ais': { color: '#FF8A3D', shape: 'ship-ais' },
    'ship-line': { color: '#22C6F0', shape: 'ship-line' }
}

const svgUri = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

function busSvg(color) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${POI_ICON_SIZE}" height="${POI_ICON_SIZE}" viewBox="0 0 28 28">
        <circle cx="14" cy="14" r="12.5" fill="${color}" stroke="#fff" stroke-width="2"/>
        <rect x="6.5" y="8" width="15" height="10.5" rx="2.2" fill="#fff"/>
        <rect x="8" y="9.5" width="4.2" height="3.2" rx="0.7" fill="${color}"/>
        <rect x="15.8" y="9.5" width="4.2" height="3.2" rx="0.7" fill="${color}"/>
        <rect x="8" y="14.2" width="12" height="1.5" rx="0.75" fill="${color}"/>
        <circle cx="10" cy="19.2" r="1.7" fill="#fff"/>
        <circle cx="18" cy="19.2" r="1.7" fill="#fff"/>
    </svg>`
}

const SHAPE_INNER = {
    station: color => `<rect x="10.5" y="6" width="2" height="16" rx="1" fill="#fff"/><rect x="6.5" y="7" width="13" height="8" rx="2" fill="#fff"/><rect x="9" y="9" width="8" height="4" rx="0.8" fill="${color}"/>`,
    rail: color => `<rect x="7" y="8" width="14" height="10" rx="3" fill="#fff"/><rect x="9" y="10" width="4" height="3" rx="0.6" fill="${color}"/><rect x="15" y="10" width="4" height="3" rx="0.6" fill="${color}"/><path d="M9.5 18 L8 21 M18.5 18 L20 21" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
    'rail-line': () => '<path d="M7 10 H21 M7 18 H21" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M9 8 V20 M14 8 V20 M19 8 V20" stroke="#fff" stroke-width="1.3"/>',
    taxi: () => '<rect x="6" y="12" width="16" height="7" rx="2" fill="#fff"/><path d="M9 12 L11 9 H17 L19 12 Z" fill="#fff"/><rect x="12" y="7" width="4" height="2.6" rx="0.8" fill="#fff"/><circle cx="10" cy="19.5" r="1.8" fill="#fff"/><circle cx="18" cy="19.5" r="1.8" fill="#fff"/>',
    'taxi-app': () => '<rect x="6" y="12" width="14" height="7" rx="2" fill="#fff"/><path d="M9 12 L11 9 H15 L17 12 Z" fill="#fff"/><circle cx="10" cy="19.5" r="1.7" fill="#fff"/><circle cx="16" cy="19.5" r="1.7" fill="#fff"/><circle cx="20" cy="8" r="3" fill="#fff"/>',
    bike: () => '<circle cx="8.5" cy="18" r="3.2" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="19.5" cy="18" r="3.2" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M8.5 18 L13 11 L17 18 M13 11 H16 M11.5 11 H15" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
    'e-bike': () => '<circle cx="8.5" cy="18" r="3.2" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="19.5" cy="18" r="3.2" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M8.5 18 L13 11 L17 18 M13 11 H16" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M15 7 L12 12 H15 L13 16" stroke="#fff" stroke-width="1.4" fill="none" stroke-linejoin="round"/>',
    ship: () => '<path d="M6 15 H22 L19 21 H9 Z" fill="#fff"/><rect x="12.5" y="8" width="1.8" height="7" fill="#fff"/><path d="M14 9 L19 14 H14 Z" fill="#fff"/>',
    'ship-ais': () => '<path d="M6 15 H22 L19 21 H9 Z" fill="#fff"/><rect x="12.5" y="8" width="1.8" height="7" fill="#fff"/><path d="M14 9 L19 14 H14 Z" fill="#fff"/><path d="M20 5 L23 10 H17 Z" fill="#fff"/>',
    'ship-line': () => '<path d="M6 14 H22 L19 20 H9 Z" fill="#fff"/><rect x="12.5" y="7" width="1.8" height="7" fill="#fff"/><path d="M14 8 L19 13 H14 Z" fill="#fff"/><path d="M7 23 Q10 21 13 23 T19 23" stroke="#fff" stroke-width="1.3" fill="none"/>'
}

function pictogramSvg(color, shape) {
    const inner = SHAPE_INNER[shape] ? SHAPE_INNER[shape](color) : SHAPE_INNER.bike(color)
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${POI_ICON_SIZE}" height="${POI_ICON_SIZE}" viewBox="0 0 28 28">
        <circle cx="14" cy="14" r="12.5" fill="${color}" stroke="#fff" stroke-width="2"/>
        ${inner}
    </svg>`
}

function poiIcon(T, group) {
    const style = ICON_STYLE[group] || { color: '#2D87FF', shape: 'bus' }
    const svg = style.shape === 'bus' ? busSvg(style.color) : pictogramSvg(style.color, style.shape)
    return new T.Icon({
        iconUrl: svgUri(svg),
        iconSize: new T.Point(POI_ICON_SIZE, POI_ICON_SIZE),
        iconAnchor: new T.Point(POI_ICON_SIZE / 2, POI_ICON_SIZE / 2)
    })
}

function clusterBaseSvg() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${CLUSTER_ICON_SIZE}" height="${CLUSTER_ICON_SIZE}" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="16" fill="#2D87FF" stroke="#fff" stroke-width="3"/>
    </svg>`
}

function clusterIcon(T, count) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CLUSTER_ICON_SIZE}" height="${CLUSTER_ICON_SIZE}" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="16" fill="#2D87FF" stroke="#fff" stroke-width="3"/>
        <text x="18" y="23" text-anchor="middle" font-family="Microsoft YaHei,sans-serif" font-size="14" font-weight="700" fill="#fff">${count}</text>
    </svg>`
    return new T.Icon({
        iconUrl: svgUri(svg),
        iconSize: new T.Point(CLUSTER_ICON_SIZE, CLUSTER_ICON_SIZE),
        iconAnchor: new T.Point(CLUSTER_ICON_SIZE / 2, CLUSTER_ICON_SIZE / 2)
    })
}

// Web 墨卡托世界像素坐标，仅用于统一聚合分组，不参与地图绘制
function worldPixel(lng, lat, zoom) {
    const scale = 256 * Math.pow(2, zoom)
    const rad = (lat * Math.PI) / 180
    return {
        x: ((lng + 180) / 360) * scale,
        y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * scale
    }
}

function groupPoints(points, zoom) {
    const groups = []
    points.forEach(point => {
        const pixel = worldPixel(point.lng, point.lat, zoom)
        const group = groups.find(item => {
            const dx = pixel.x - item.x
            const dy = pixel.y - item.y
            return Math.sqrt(dx * dx + dy * dy) <= CLUSTER_GRID_SIZE
        })
        if (group) {
            group.items.push(point)
            group.x = (group.x * (group.items.length - 1) + pixel.x) / group.items.length
            group.y = (group.y * (group.items.length - 1) + pixel.y) / group.items.length
        } else {
            groups.push({ x: pixel.x, y: pixel.y, items: [point] })
        }
    })
    return groups
}

function groupCenter(group) {
    const sum = group.items.reduce((acc, item) => ({ lng: acc.lng + item.lng, lat: acc.lat + item.lat }), { lng: 0, lat: 0 })
    return { lng: sum.lng / group.items.length, lat: sum.lat / group.items.length }
}

function collectPoints(groups) {
    const points = []
    const seen = new Set()
    groups.forEach(group => {
        const groupPoints = group === 'bus-vehicle'
            ? busVehiclePoints()
            : group === 'bus-station'
                ? busStationPoints()
                : group === 'shuttle' || group === 'chartered'
                    ? coachVehiclePoints(group === 'shuttle' ? 'scheduled' : 'charter')
                    : (POIS_BY_GROUP[group] || [])
        groupPoints.forEach(point => {
            const key = `${point.lng},${point.lat}`
            if (seen.has(key)) return
            seen.add(key)
            points.push({ ...point, group })
        })
    })
    return points
}

let activeHandle = null

function clearActive() {
    if (activeHandle && typeof activeHandle.clear === 'function') activeHandle.clear()
    activeHandle = null
    mapService.clearGroup(LEGEND_GROUP)
}

export function groupsFromVisibility(visibility = {}) {
    const groups = []
    Object.keys(visibility).forEach(key => {
        if (!visibility[key]) return
        ;(LEGEND_GROUP_MAP[key] || []).forEach(group => {
            if (groups.indexOf(group) < 0) groups.push(group)
        })
    })
    return groups
}

function bindPoiEvents(marker, point, onPoiClick) {
    if (!marker) return
    marker.addEventListener('click', () => {
        if (typeof onPoiClick === 'function') onPoiClick(point)
    })
    if (!point.tooltip) return
    // 悬浮浮窗在点位上方展示（mapService 负责定位）
    const anchor = { iconSize: POI_ICON_SIZE, iconShape: 'dot' }
    marker.addEventListener('mouseover', () => mapService.showPoiFloat(point, anchor))
    marker.addEventListener('mouseout', () => mapService.hidePoiFloat())
}

/**
 * 按图例勾选状态撒点：所有类型的点位统一参与聚合，聚合时隐藏各自图标，只显示总数图标。
 * @param {string[]} groups 需要显示的点位分组
 * @param {Function} [onPoiClick] POI 点击回调，参数为对应点位数据
 * @returns {{ clear: Function }|null}
 */
export function renderLegendPois(groups = [], onPoiClick) {
    clearActive()
    const T = mapService.T
    const points = collectPoints(groups)
    if (!T || !mapService.map || !points.length) return null

    if (typeof T.MarkerClusterer === 'function') {
        // 一个聚合器管理全部点位，不同类型共用聚合图标；聚合器自行接管 marker 的添加与隐藏
        const markers = points.map(point => {
            const marker = new T.Marker(
                new T.LngLat(point.lng, point.lat),
                { icon: poiIcon(T, point.group), title: point.name }
            )
            bindPoiEvents(marker, point, onPoiClick)
            return marker
        })
        const clusterer = new T.MarkerClusterer(mapService.map, {
            markers,
            gridSize: CLUSTER_GRID_SIZE,
            maxZoom: MAX_CLUSTER_ZOOM,
            styles: [{
                url: svgUri(clusterBaseSvg()),
                size: [CLUSTER_ICON_SIZE, CLUSTER_ICON_SIZE],
                offset: new T.Point(-CLUSTER_ICON_SIZE / 2, -CLUSTER_ICON_SIZE / 2),
                textColor: '#fff',
                textSize: 13,
                range: [0, 10000]
            }]
        })
        activeHandle = {
            clear() {
                clusterer.clearMarkers()
                mapService.clearGroup(LEGEND_GROUP)
            }
        }
        return activeHandle
    }

    const draw = () => {
        mapService.clearGroup(LEGEND_GROUP)
        const zoom = mapService.map.getZoom()
        groupPoints(points, zoom).forEach(item => {
            if (item.items.length > 1 && zoom <= MAX_CLUSTER_ZOOM) {
                const center = groupCenter(item)
                mapService.addMarker(
                    { lng: center.lng, lat: center.lat },
                    { icon: clusterIcon(T, item.items.length), title: `${item.items.length}个点位` },
                    LEGEND_GROUP
                )
            } else {
                item.items.forEach(point => {
                    const marker = mapService.addMarker(
                        { lng: point.lng, lat: point.lat },
                        { icon: poiIcon(T, point.group), title: point.name },
                        LEGEND_GROUP
                    )
                    bindPoiEvents(marker, point, onPoiClick)
                })
            }
        })
    }

    draw()
    const onZoomEnd = () => draw()
    mapService.map.addEventListener('zoomend', onZoomEnd)
    activeHandle = {
        clear() {
            mapService.map.removeEventListener('zoomend', onZoomEnd)
            mapService.clearGroup(LEGEND_GROUP)
        }
    }
    return activeHandle
}

export function clearLegendPois() {
    clearActive()
}
