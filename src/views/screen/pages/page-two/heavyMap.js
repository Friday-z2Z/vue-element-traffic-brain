import { getMapFeatures } from '@/api/screen/freight'
import { mapService } from '@/utils/map'
import { pickData } from './utils'

const GROUP = 'page-two-heavy-map'

const COLORS = {
    loaded: '#2D87FF',
    empty: '#22C6F0',
    gray: '#A8B4C8',
    enterprise: '#F5A623',
    district: '#2D87FF',
    flow: '#F5A623'
}

let features = []
let visibility = {}
let handlers = {}
let infoWindow = null

const pick = (source, fields, fallback = '—') => {
    for (let index = 0; index < fields.length; index++) {
        const value = source && source[fields[index]]
        if (value !== undefined && value !== null && value !== '') return value
    }
    return fallback
}
const attr = (feature, fields, fallback) => pick(feature && feature.attributes, fields, pick(feature, fields, fallback))
const text = value => String(value === undefined || value === null || value === '' ? '—' : value)

function normalizeKind(feature) {
    const value = String(feature.layer || feature.type || feature.kind || '').toLowerCase()
    if (['loaded', 'loaded-truck', 'heavy-loaded', '在线重车'].some(key => value.indexOf(key) >= 0)) return 'loaded'
    if (['empty', 'empty-truck', '在线空车'].some(key => value.indexOf(key) >= 0)) return 'empty'
    if (['gray', 'offline', '灰色车辆'].some(key => value.indexOf(key) >= 0)) return 'gray'
    if (['enterprise', 'company', '运输企业'].some(key => value.indexOf(key) >= 0)) return 'enterprise'
    if (['district', 'region', '区县底图'].some(key => value.indexOf(key) >= 0)) return 'district'
    if (['flow', 'route', 'line', '市域货运流向'].some(key => value.indexOf(key) >= 0)) return 'flow'
    return ''
}

function lngLatOf(row) {
    if (!row) return null
    const lng = row.lng !== undefined ? row.lng : row.longitude
    const lat = row.lat !== undefined ? row.lat : row.latitude
    if (lng === undefined || lng === null || lat === undefined || lat === null) return null
    const T = mapService.getT()
    return T ? new T.LngLat(Number(lng), Number(lat)) : null
}

function pointsOf(feature) {
    const raw = attr(feature, ['boundary', 'polygon', 'points', 'path', 'coordinates'], null)
    if (!Array.isArray(raw)) return []
    return raw.map(row => Array.isArray(row)
        ? new (mapService.getT().LngLat)(Number(row[0]), Number(row[1]))
        : lngLatOf(row)).filter(Boolean)
}

function smallRect(center) {
    const T = mapService.getT()
    const span = 0.008
    return [
        new T.LngLat(center.lng - span, center.lat + span),
        new T.LngLat(center.lng + span, center.lat + span),
        new T.LngLat(center.lng + span, center.lat - span),
        new T.LngLat(center.lng - span, center.lat - span)
    ]
}

function popupShell(title, rows, extra = '') {
    const body = rows.map(([label, value]) =>
        `<div class="heavy-map-popup__row"><span>${label}</span><b>${text(value)}</b></div>`
    ).join('')
    return `<div class="heavy-map-popup">` +
        `<div class="heavy-map-popup__head"><span>${text(title)}</span></div>` +
        body + extra + `</div>`
}

function vehiclePopup(feature, kind) {
    const status = attr(feature, ['status', 'realtimeStatus', '实时状态'], kind === 'loaded' ? '在线-重车' : kind === 'empty' ? '在线-空车' : '灰色车辆')
    const extra = '<button type="button" class="heavy-map-popup__action" onclick="window.__heavyMapTrack && window.__heavyMapTrack()">轨迹查询</button>'
    return popupShell(attr(feature, ['plateNo', 'plate', '车牌号', 'name']), [
        ['车牌', attr(feature, ['plateNo', 'plate', '车牌号', 'name'])],
        ['车型', attr(feature, ['vehicleType', '车型'])],
        ['所属企业', attr(feature, ['companyName', 'enterpriseName', '所属企业'])],
        ['驾驶员', attr(feature, ['driverName', '驾驶员'])],
        ['GPS定位时间', attr(feature, ['gpsTime', '定位时间'])],
        ['实时速度', `${text(attr(feature, ['speed', '实时速度']))} km/h`],
        ['方向', attr(feature, ['direction', '方向'])],
        ['实时状态', status]
    ], extra)
}

function enterprisePopup(feature) {
    return popupShell(attr(feature, ['name', 'enterpriseName', 'companyName']), [
        ['名称', attr(feature, ['name', 'enterpriseName', 'companyName'])],
        ['类型', attr(feature, ['type', 'enterpriseType'], '运输企业')],
        ['所属区县', attr(feature, ['districtName', 'regionName', 'district'])],
        ['规模', attr(feature, ['scale', 'capacity', '规模'])]
    ])
}

function closePopup() {
    if (infoWindow) {
        try { infoWindow.close() } catch (e) { /* 已关闭时忽略 */ }
        infoWindow = null
    }
}

function ensurePopupStyles() {
    if (typeof document === 'undefined' || document.getElementById('heavy-map-popup-style')) return
    const style = document.createElement('style')
    style.id = 'heavy-map-popup-style'
    style.textContent = [
        '.heavy-map-popup{width:244px;background:transparent;border:0;box-shadow:none;',
        'padding:0;box-sizing:border-box;color:#1b2438;font:12px/1.5 "Microsoft YaHei",sans-serif;}',
        '.heavy-map-popup__head{display:flex;align-items:center;gap:8px;',
        'padding-bottom:8px;margin-bottom:6px;border-bottom:1px solid #e7f1fe;font-size:14px;font-weight:700;}',
        '.heavy-map-popup__row{display:flex;gap:8px;min-height:22px;color:#6b7c99;}',
        '.heavy-map-popup__row span{flex:0 0 86px;white-space:nowrap;}',
        '.heavy-map-popup__row b{flex:1;min-width:0;color:#1b2438;font-weight:600;word-break:break-all;}',
        '.heavy-map-popup__action{width:100%;margin-top:8px;padding:6px 0;border:1px solid #2d87ff;border-radius:4px;',
        'background:#fff;color:#2d87ff;font-size:12px;cursor:pointer;}'
    ].join('')
    document.head.appendChild(style)
}

function openPopup(content, lnglat) {
    ensurePopupStyles()
    const T = mapService.getT()
    const map = mapService.getMap()
    if (!T || !map || !lnglat) return
    closePopup()
    infoWindow = new T.InfoWindow(content, { offset: new T.Point(0, -16) })
    map.openInfoWindow(infoWindow, lnglat)
}

function tooltip(title, rows) {
    const body = rows.map(([label, value]) =>
        `<div class="map-mini-tip__row"><span>${label}</span><b>${text(value)}</b></div>`
    ).join('')
    return `<div class="map-mini-tip__title">${text(title)}</div>${body}`
}

function renderVehicle(feature, kind) {
    const position = lngLatOf(feature)
    if (!position) return
    mapService.addPoi({
        lng: position.lng,
        lat: position.lat,
        name: '',
        color: COLORS[kind],
        code: `${kind}-${feature.id || feature.recordCode || Math.random()}`,
        onClick: () => openPopup(vehiclePopup(feature, kind), position)
    }, { iconSize: 28, iconShape: 'pin' }, GROUP)
}

function renderPolygon(feature, kind) {
    const T = mapService.getT()
    if (!T) return
    const center = lngLatOf(feature)
    const points = pointsOf(feature)
    const lnglats = points.length >= 3 ? points : (center ? smallRect(center) : [])
    if (!lnglats.length) return
    const overlay = kind === 'enterprise'
        ? new T.Polygon(lnglats, { color: COLORS[kind], weight: 3, opacity: 1, fillColor: COLORS[kind], fillOpacity: 0.38 })
        : new T.Polygon(lnglats, { color: COLORS[kind], weight: 1, fillColor: COLORS[kind], fillOpacity: 0.08 })
    if (kind === 'enterprise') {
        overlay.addEventListener('click', () => openPopup(enterprisePopup(feature), center))
        const name = attr(feature, ['name', 'enterpriseName', 'companyName'])
        if (name && center) {
            const label = new T.Label({
                text: `<span class="map-poi-label">${String(name)}</span>`,
                position: center,
                offset: new T.Point(0, -8)
            })
            mapService.addOverlay(label, GROUP)
        }
    } else {
        const content = tooltip(attr(feature, ['name', 'regionName', '区县']), [
            ['底数', attr(feature, ['total', 'count', 'baseCount', '底数'])]
        ])
        overlay.addEventListener('mouseover', event => mapService.showPoiFloat({ lng: event.lnglat.lng, lat: event.lnglat.lat, tooltip: content, tooltipClass: 'map-poi-tooltip--mini' }, { iconSize: 0, iconShape: 'dot' }))
        overlay.addEventListener('mousemove', event => mapService.movePoiFloat(event.lnglat.lng, event.lnglat.lat))
        overlay.addEventListener('mouseout', () => mapService.hidePoiFloat())
    }
    mapService.addOverlay(overlay, GROUP)
}

function renderFlow(feature) {
    const T = mapService.getT()
    if (!T) return
    let points = pointsOf(feature)
    if (points.length < 2) {
        const from = attr(feature, ['fromPoint', 'origin'], null)
        const to = attr(feature, ['toPoint', 'destination'], null)
        const a = lngLatOf(from || feature)
        const b = lngLatOf(to)
        points = [a, b].filter(Boolean)
    }
    if (points.length < 2) return
    const overlay = new T.Polyline(points, { color: COLORS.flow, weight: 4, opacity: 0.85 })
    const content = tooltip(attr(feature, ['name', 'direction', '流向']), [
        ['日均车流量', `${text(attr(feature, ['dailyFlow', '日均车流量']))} 辆`],
        ['日均货运量', `${text(attr(feature, ['dailyVolume', '日均货运量']))} 万吨`],
        ['主要货类', attr(feature, ['cargoTypes', '主要货类'])],
        ['平均在途时长', `${text(attr(feature, ['duration', '平均在途时长']))} 小时`],
        ['准确率', attr(feature, ['accuracy', '准确率'])]
    ])
    overlay.addEventListener('mouseover', event => mapService.showPoiFloat({ lng: event.lnglat.lng, lat: event.lnglat.lat, tooltip: content }, { iconSize: 0, iconShape: 'dot' }))
    overlay.addEventListener('mousemove', event => mapService.movePoiFloat(event.lnglat.lng, event.lnglat.lat))
    overlay.addEventListener('mouseout', () => mapService.hidePoiFloat())
    mapService.addOverlay(overlay, GROUP)
}

function render() {
    mapService.clearGroup(GROUP)
    closePopup()
    features.forEach(feature => {
        const kind = normalizeKind(feature)
        if (!kind || visibility[kind] === false) return
        if (['loaded', 'empty', 'gray'].indexOf(kind) >= 0) renderVehicle(feature, kind)
        else if (kind === 'enterprise' || kind === 'district') renderPolygon(feature, kind)
        else if (kind === 'flow') renderFlow(feature)
    })
}

export async function loadHeavyMap(nextHandlers = {}) {
    handlers = nextHandlers
    if (typeof window !== 'undefined') {
        window.__closeHeavyMapPopup = closePopup
        window.__heavyMapTrack = () => handlers.onTrack && handlers.onTrack()
    }
    try {
        await mapService.ready()
        const layerQueries = [
            { mapView: 'heavy', layer: 'loaded' },
            { mapView: 'heavy', layer: 'empty' },
            { mapView: 'heavy', layer: 'gray' },
            { mapView: 'heavy', layer: 'enterprise' },
            { mapView: 'heavy', layer: 'district' },
            { mapView: 'heavy', layer: 'flow' }
        ]
        const results = await Promise.all(layerQueries.map(query =>
            getMapFeatures({ ...query, page: 1, pageSize: 100 }).catch(() => null)
        ))
        const map = Object.create(null)
        results.forEach(res => {
            const data = pickData(res) || {}
            ;(data.list || []).forEach(feature => {
                map[feature.id || feature.recordCode || `${feature.name}-${feature.longitude}-${feature.latitude}`] = feature
            })
        })
        features = Object.keys(map).map(key => map[key]).filter(feature => normalizeKind(feature))
        render()
        fitView()
    } catch (e) {
        console.warn('[重载普货] 地图要素加载失败', e)
    }
}

/** 视野自适应：按当前可见点/面包围盒留边；流向线跨市，不参与计算 */
function fitView() {
    let minLng = Infinity
    let minLat = Infinity
    let maxLng = -Infinity
    let maxLat = -Infinity
    const push = (lng, lat) => {
        if (!isFinite(lng) || !isFinite(lat)) return
        minLng = Math.min(minLng, lng)
        maxLng = Math.max(maxLng, lng)
        minLat = Math.min(minLat, lat)
        maxLat = Math.max(maxLat, lat)
    }
    features.forEach(feature => {
        const kind = normalizeKind(feature)
        if (!kind || visibility[kind] === false || kind === 'flow') return
        if (feature.longitude !== undefined && feature.longitude !== null && feature.latitude !== undefined) {
            push(Number(feature.longitude), Number(feature.latitude))
        }
        if (kind !== 'enterprise' && kind !== 'district') return
        const raw = attr(feature, ['boundary', 'polygon', 'points', 'coordinates'], null)
        if (!Array.isArray(raw)) return
        raw.forEach(point => {
            if (Array.isArray(point)) push(Number(point[0]), Number(point[1]))
            else if (point) push(Number(point.lng !== undefined ? point.lng : point.longitude), Number(point.lat !== undefined ? point.lat : point.latitude))
        })
    })
    if (!isFinite(minLng) || !isFinite(minLat)) return
    const padLng = Math.max((maxLng - minLng) * 0.16, 0.04)
    const padLat = Math.max((maxLat - minLat) * 0.12, 0.03)
    try {
        mapService.fitBounds(
            { minLng: minLng - padLng, maxLng: maxLng + padLng, minLat: minLat - padLat, maxLat: maxLat + padLat },
            { margins: [60, 300, 130, 320] }
        )
    } catch (e) {
        console.warn('[重载普货] 视野自适应失败', e)
    }
}

export function setHeavyVisibility(nextVisibility) {
    visibility = nextVisibility || {}
    render()
}

export function clearHeavyMap() {
    features = []
    visibility = {}
    handlers = {}
    closePopup()
    mapService.clearGroup(GROUP)
}
