import { getMapLayers } from '@/api/screen/freight-topic'
import { getMapFeatures } from '@/api/screen/freight'
import { mapService } from '@/utils/map'
import { pickData } from './utils'

// ============================================================
// 货运专题地图图层（按原型 物畅其流-交互原型-外发版.html）
// - 图层与图例项由 freight_map_layer_dict 下发，in_legend=0 的层（流向）常开不进图例
// - 点位点击弹信息卡：车辆卡附「轨迹查询」，船舶卡附「船舶详情」二级下钻
// - 流向线点击弹 OD 信息卡，可下钻到在途车辆清单
// ============================================================

const GROUP = 'page-two-topic-map'
const DEFAULT_COLOR = '#2D87FF'

let layers = []
let features = []
let visibility = {}
let currentTopic = ''
let infoWindow = null

const pick = (source, fields, fallback = '—') => {
    for (let index = 0; index < fields.length; index++) {
        const value = source && source[fields[index]]
        if (value !== undefined && value !== null && value !== '') return value
    }
    return fallback
}
const attr = (feature, fields, fallback) => pick(attrsOf(feature), fields, pick(feature, fields, fallback))
const text = value => String(value === undefined || value === null || value === '' ? '—' : value)

/** 要素属性：接口给的是 JSON 字符串，统一解析成对象再取字段。 */
function attrsOf(feature) {
    const raw = feature && feature.attributes
    if (!raw) return {}
    if (typeof raw === 'string') {
        try {
            return JSON.parse(raw) || {}
        } catch (e) {
            return {}
        }
    }
    return raw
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
    const T = mapService.getT()
    if (!T) return []
    return raw.map(row => (Array.isArray(row)
        ? new T.LngLat(Number(row[0]), Number(row[1]))
        : lngLatOf(row))).filter(Boolean)
}

function sizeRect(center, span) {
    const T = mapService.getT()
    const gap = span || 0.008
    return [
        new T.LngLat(center.lng - gap, center.lat + gap),
        new T.LngLat(center.lng + gap, center.lat + gap),
        new T.LngLat(center.lng + gap, center.lat - gap),
        new T.LngLat(center.lng - gap, center.lat - gap)
    ]
}

function layerOf(code) {
    return layers.find(item => item.layer === code) || { layer: code, label: code, color: DEFAULT_COLOR, geometryType: 'point' }
}

/**
 * 当前可见点/面的外包框（不含流向、通道这类跨市线条，避免视野被拉到外市）。
 */
function boundsOfVisible() {
    let minLng = Infinity
    let minLat = Infinity
    let maxLng = -Infinity
    let maxLat = -Infinity
    features.forEach(feature => {
        if (!feature || !feature.layer) return
        if (visibility[feature.layer] === false) return
        const geometryType = String(layerOf(feature.layer).geometryType || 'point').toLowerCase()
        if (geometryType === 'line') return
        const candidates = []
        const center = lngLatOf(feature)
        if (center) candidates.push(center)
        if (geometryType === 'polygon') candidates.push(...pointsOf(feature))
        candidates.forEach(point => {
            if (!point) return
            minLng = Math.min(minLng, point.lng)
            maxLng = Math.max(maxLng, point.lng)
            minLat = Math.min(minLat, point.lat)
            maxLat = Math.max(maxLat, point.lat)
        })
    })
    if (!isFinite(minLng) || !isFinite(minLat)) return null
    return { minLng, minLat, maxLng, maxLat }
}

// ---------------- 信息卡（原型：逐字段 KV，车辆附轨迹查询、船舶附船舶详情） ----------------

function ensurePopupStyles() {
    if (typeof document === 'undefined' || document.getElementById('topic-map-popup-style')) return
    const style = document.createElement('style')
    style.id = 'topic-map-popup-style'
    style.textContent = [
        '.topic-map-popup{width:250px;background:transparent;border:0;box-shadow:none;padding:0;',
        'box-sizing:border-box;color:#1b2438;font:12px/1.5 "Microsoft YaHei",sans-serif;}',
        '.topic-map-popup__head{display:flex;align-items:center;gap:8px;padding-bottom:8px;margin-bottom:6px;',
        'border-bottom:1px solid #e7f1fe;font-size:14px;font-weight:700;}',
        '.topic-map-popup__row{display:flex;gap:8px;min-height:22px;color:#6b7c99;}',
        '.topic-map-popup__row span{flex:0 0 82px;white-space:nowrap;}',
        '.topic-map-popup__row b{flex:1;min-width:0;color:#1b2438;font-weight:600;word-break:break-all;}',
        '.topic-map-popup__action{width:100%;margin-top:8px;padding:6px 0;border:1px solid #2d87ff;border-radius:4px;',
        'background:#fff;color:#2d87ff;font-size:12px;cursor:pointer;}'
    ].join('')
    document.head.appendChild(style)
}

function popupShell(title, rows, extra = '') {
    const body = rows.map(([label, value]) =>
        `<div class="topic-map-popup__row"><span>${label}</span><b>${text(value)}</b></div>`
    ).join('')
    return `<div class="topic-map-popup">` +
        `<div class="topic-map-popup__head"><span>${text(title)}</span></div>` +
        body + extra + `</div>`
}

function closePopup() {
    if (infoWindow) {
        try { infoWindow.close() } catch (e) { /* 已关闭 */ }
        infoWindow = null
    }
}

function openPopup(content, position) {
    ensurePopupStyles()
    const T = mapService.getT()
    const map = mapService.getMap()
    if (!T || !map || !position) return
    closePopup()
    infoWindow = new T.InfoWindow(content, { offset: new T.Point(0, -16) })
    map.openInfoWindow(infoWindow, position)
}

// 名称类字段，按图层语义取不同的主键
const NAME_FIELDS = ['name', 'plateNo', 'plate', 'shipName', 'vesselName', 'enterpriseName', 'companyName', 'regionName']

function isShipLayer(code) {
    return code === 'vessel' || code === 'vessel_berthed'
}

function isVehicleLayer(code) {
    return code === 'vehicle' || code === 'loaded' || code === 'empty' || code === 'gray'
}

/** 把要素属性转成逐字段 KV，附「轨迹查询」「船舶详情」等动作。 */
function pointPopup(feature, layer) {
    const rows = []
    const name = attr(feature, NAME_FIELDS, layer.label)
    const statusFallback = layer.label
    // 车辆卡标题就是车牌，不再重复一行「名称」
    const isVehicle = isVehicleLayer(layer.layer)
    if (!isVehicle) rows.push(['名称', name])
    if (isVehicle) {
        rows.push(['车牌', attr(feature, ['plateNo', 'plate', '车牌号'], name)])
        rows.push(['所属企业', attr(feature, ['companyName', 'enterpriseName', '所属企业'])])
        rows.push(['车型', attr(feature, ['vehicleType', '车型'])])
        rows.push(['驾驶员', attr(feature, ['driverName', '驾驶员'])])
        rows.push(['实时速度', attr(feature, ['speed', '实时速度'])])
        rows.push(['定位时间', attr(feature, ['gpsTime', '定位时间', 'recordDate'])])
        rows.push(['实时状态', attr(feature, ['status', 'realtimeStatus', '实时状态'], statusFallback)])
    } else if (isShipLayer(layer.layer)) {
        rows.push(['船舶识别号', attr(feature, ['recordCode', 'shipId', 'mmsi', '船舶识别号'])])
        rows.push(['所有人/经营人', attr(feature, ['enterpriseName', 'companyName', 'owner'])])
        rows.push(['船型', attr(feature, ['vehicleType', 'shipType', '船型'])])
        rows.push(['总吨', attr(feature, ['capacity', 'tonnage', '总吨'])])
        rows.push(['航次', attr(feature, ['voyageNo', 'voyage', '航次'])])
        rows.push(['船舶状态', attr(feature, ['status', '航行状态'], layer.label)])
    } else if (layer.geometryType === 'polygon') {
        rows.push(['区县', attr(feature, ['regionName', 'districtName', '区县'])])
        rows.push(['底数', attr(feature, ['weight', 'value', '底数'])])
        rows.push(['统计日期', attr(feature, ['recordDate', '统计日期'])])
    } else {
        rows.push(['所属企业', attr(feature, ['enterpriseName', 'companyName', '所属企业'])])
        rows.push(['状态', attr(feature, ['status', '状态'])])
        rows.push(['统计日期', attr(feature, ['recordDate', '统计日期'])])
    }
    let extra = ''
    if (isVehicleLayer(layer.layer)) {
        extra = '<button type="button" class="topic-map-popup__action" onclick="window.__topicMapTrack && window.__topicMapTrack()">轨迹查询</button>'
    } else if (isShipLayer(layer.layer)) {
        extra = '<button type="button" class="topic-map-popup__action" onclick="window.__topicMapShip && window.__topicMapShip()">船舶详情</button>'
    }
    return popupShell(name, rows, extra)
}

/** 流向线：OD 信息卡，可下钻到在途车辆清单（原型注释原文）。 */
function odPopup(feature, layer) {
    const from = attr(feature, ['fromName', 'originName', 'startName', 'from'], '—')
    const to = attr(feature, ['toName', 'destinationName', 'endName', 'to'], '—')
    const title = attr(feature, ['name', 'direction', '流向'], layer.label)
    const rows = [
        ['起点', from],
        ['终点', to],
        ['日均流量', attr(feature, ['vol', 'volume', 'weight', '日均流量'])],
        ['主要货类', attr(feature, ['cargoType', '主要货类'])],
        ['平均在途', attr(feature, ['duration', '平均在途时长'])],
        ['统计日期', attr(feature, ['recordDate', '统计日期'])]
    ]
    const extra = '<button type="button" class="topic-map-popup__action" onclick="window.__topicMapOd && window.__topicMapOd()">查看在途车辆</button>'
    return popupShell(title, rows, extra)
}

// ---------------- 渲染 ----------------

function renderPoint(feature, layer) {
    const position = lngLatOf(feature)
    if (!position) return
    mapService.addPoi({
        lng: position.lng,
        lat: position.lat,
        name: '',
        color: layer.color || DEFAULT_COLOR,
        code: `${layer.layer}-${feature.id || feature.recordCode || Math.random()}`,
        onClick: () => {
            window.__topicMapTrack = () => { const hook = callbacks.onTrack; if (hook) hook(feature) }
            window.__topicMapShip = () => { const hook = callbacks.onShipDetail; if (hook) hook(feature) }
            openPopup(pointPopup(feature, layer), position)
        }
    }, { iconSize: 24, iconShape: 'pin' }, GROUP)
}

function renderPolygon(feature, layer) {
    const T = mapService.getT()
    if (!T) return
    const center = lngLatOf(feature)
    const points = pointsOf(feature)
    const lnglats = points.length >= 3 ? points : (center ? sizeRect(center) : [])
    if (!lnglats.length) return
    const color = layer.color || DEFAULT_COLOR
    const overlay = new T.Polygon(lnglats, {
        color,
        weight: 1,
        opacity: 0.9,
        fillColor: color,
        fillOpacity: 0.14
    })
    const content = pointPopup(feature, layer)
    overlay.addEventListener('click', event => openPopup(content, event.lnglat || center))
    overlay.addEventListener('mouseover', event => mapService.showPoiFloat({
        lng: event.lnglat.lng,
        lat: event.lnglat.lat,
        tooltip: `<div class="map-mini-tip__title">${text(attr(feature, ['name', 'regionName'], layer.label))}</div>`
    }, { iconSize: 0, iconShape: 'dot' }))
    overlay.addEventListener('mousemove', event => mapService.movePoiFloat(event.lnglat.lng, event.lnglat.lat))
    overlay.addEventListener('mouseout', () => mapService.hidePoiFloat())
    mapService.addOverlay(overlay, GROUP)
    const name = attr(feature, ['name', 'regionName'], '')
    if (name && center) {
        const label = new T.Label({
            text: `<span class="map-poi-label">${String(name)}</span>`,
            position: center,
            offset: new T.Point(0, -8)
        })
        mapService.addOverlay(label, GROUP)
    }
}

function renderLine(feature, layer) {
    const T = mapService.getT()
    if (!T) return
    let points = pointsOf(feature)
    if (points.length < 2) {
        const from = attr(feature, ['fromPoint', 'origin', 'from'], null)
        const to = attr(feature, ['toPoint', 'destination', 'to'], null)
        const a = lngLatOf(from || feature)
        const b = lngLatOf(to)
        points = [a, b].filter(Boolean)
    }
    if (points.length < 2) return
    const color = layer.color || DEFAULT_COLOR
    const overlay = new T.Polyline(points, { color, weight: 4, opacity: 0.85 })
    const content = odPopup(feature, layer)
    overlay.addEventListener('click', event => {
        window.__topicMapOd = () => { const hook = callbacks.onOdDrill; if (hook) hook(feature, layer) }
        openPopup(content, event.lnglat || points[0])
    })
    overlay.addEventListener('mouseover', event => mapService.showPoiFloat({
        lng: event.lnglat.lng,
        lat: event.lnglat.lat,
        tooltip: `<div class="map-mini-tip__title">${text(attr(feature, ['name', 'direction', '流向'], layer.label))}</div>`
    }, { iconSize: 0, iconShape: 'dot' }))
    overlay.addEventListener('mousemove', event => mapService.movePoiFloat(event.lnglat.lng, event.lnglat.lat))
    overlay.addEventListener('mouseout', () => mapService.hidePoiFloat())
    mapService.addOverlay(overlay, GROUP)
}

function render() {
    mapService.clearGroup(GROUP)
    closePopup()
    if (!mapService.getT()) return
    features.forEach(feature => {
        const layer = layerOf(feature.layer)
        // 不进图例的层（流向）常开，其余按勾选状态
        if (layer.inLegend && visibility[layer.layer] === false) return
        const kind = String(layer.geometryType || 'point').toLowerCase()
        if (kind === 'line') renderLine(feature, layer)
        else if (kind === 'polygon' || kind === 'heat') renderPolygon(feature, layer)
        else renderPoint(feature, layer)
    })
}

// ---------------- 对外 ----------------

let callbacks = {}

/** 读取某专题的图层定义（图例用），接口不可用时返回空数组。 */
export async function fetchTopicLayers(mapView) {
    const data = pickData(await getMapLayers({ mapView, page: 1, pageSize: 100 }).catch(() => null)) || {}
    const list = Array.isArray(data.list) ? data.list : []
    return list
        .filter(item => item && item.layer)
        .map(item => ({
            layer: item.layer,
            label: item.layerName || item.layer,
            color: item.color || DEFAULT_COLOR,
            geometryType: item.geometryType || 'point',
            checked: Number(item.defaultVisible) !== 0,
            // 缺字段时按进图例处理，避免旧数据把图例吞掉
            inLegend: item.inLegend === undefined || item.inLegend === null ? true : Number(item.inLegend) !== 0,
            sortOrder: Number(item.sortOrder) || 0,
            description: item.description || ''
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder)
}

/**
 * 进入专题：拉图层定义与各图层要素并绘制。
 * options.onTrack(feature) 车辆轨迹查询；options.onShipDetail(feature) 船舶详情；
 * options.onOdDrill(feature, layer) 流向下钻在途车辆清单。
 */
export async function loadTopicMap(topic, options = {}) {
    if (!topic) return
    currentTopic = topic
    callbacks = options || {}
    try {
        await mapService.ready()
        layers = await fetchTopicLayers(topic)
        const results = await Promise.all(layers.map(layer =>
            getMapFeatures({ mapView: topic, layer: layer.layer, page: 1, pageSize: 100 }).catch(() => null)
        ))
        const merged = {}
        results.forEach(res => {
            const data = pickData(res) || {}
            ;(data.list || []).forEach(feature => {
                const key = feature.id || feature.recordCode || `${feature.name}-${feature.longitude}-${feature.latitude}`
                merged[key] = feature
            })
        })
        features = Object.keys(merged).map(key => merged[key]).filter(item => item && item.layer)
        visibility = layers.reduce((result, layer) => {
            result[layer.layer] = layer.checked
            return result
        }, {})
        render()
        const bounds = boundsOfVisible()
        if (bounds) {
            const padLng = Math.max((bounds.maxLng - bounds.minLng) * 0.16, 0.04)
            const padLat = Math.max((bounds.maxLat - bounds.minLat) * 0.12, 0.03)
            const padded = {
                minLng: bounds.minLng - padLng,
                maxLng: bounds.maxLng + padLng,
                minLat: bounds.minLat - padLat,
                maxLat: bounds.maxLat + padLat
            }
            try { mapService.fitBounds(padded, { margins: [60, 300, 130, 320] }) } catch (e) { console.warn('[货运专题] 地图自适应视野失败', e) }
        }
    } catch (e) {
        console.warn('[货运专题] 地图图层加载失败', e)
    }
}

export function setTopicVisibility(next) {
    visibility = next || {}
    render()
}

/**
 * 专题内搜索：按图例名单里的点位层逐层模糊查，命中后地图定位并弹信息卡。
 * 找不到返回 null，由调用方提示。
 */
export async function searchTopicMap(keyword) {
    const text = String(keyword || '').trim()
    if (!text || !currentTopic) return null
    const targets = layers.filter(layer => String(layer.geometryType || 'point').toLowerCase() === 'point')
    for (let index = 0; index < targets.length; index++) {
        const layer = targets[index]
        const res = await getMapFeatures({ mapView: currentTopic, layer: layer.layer, keyword: text, page: 1, pageSize: 1 }).catch(() => null)
        const data = pickData(res) || {}
        const hit = (data.list || [])[0]
        if (!hit) continue
        const position = lngLatOf(hit)
        if (!position) continue
        mapService.panTo(position.lng, position.lat)
        mapService.setZoom(Math.max(Number(mapService.getZoom()) || 10, 13))
        window.__topicMapTrack = () => { const hook = callbacks.onTrack; if (hook) hook(hit) }
        window.__topicMapShip = () => { const hook = callbacks.onShipDetail; if (hook) hook(hit) }
        openPopup(pointPopup(hit, layer), position)
        return { layer: layer.layer, label: layer.label, name: attr(hit, NAME_FIELDS, '') }
    }
    return null
}

export function clearTopicMap() {
    currentTopic = ''
    layers = []
    features = []
    visibility = {}
    callbacks = {}
    closePopup()
    mapService.clearGroup(GROUP)
}

export function currentTopicView() {
    return currentTopic
}
