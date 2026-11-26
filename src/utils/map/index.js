import { loadTianditu } from '../tianditu'

// 宁波中心与行政边界：用于限制最小缩放，使缩小到“全市刚好在视图内”即止
export const NINGBO_CENTER = { lng: 121.55, lat: 29.875 }
export const NINGBO_BOUNDS = {
    minLng: 120.85,
    minLat: 28.85,
    maxLng: 122.2,
    maxLat: 30.1
}
const DEFAULT_MIN_ZOOM = 9
const DEFAULT_MAX_ZOOM = 18

// 拖拽范围：比宁波行政边界略大，保证全屏时四周仍可露出地图、又不会拖出太远
const PAN_MARGIN = 0.6
export const NINGBO_PAN_BOUNDS = {
    minLng: NINGBO_BOUNDS.minLng - PAN_MARGIN,
    minLat: NINGBO_BOUNDS.minLat - PAN_MARGIN,
    maxLng: NINGBO_BOUNDS.maxLng + PAN_MARGIN,
    maxLat: NINGBO_BOUNDS.maxLat + PAN_MARGIN
}

/**
 * 地图服务（单例）：封装天地图实例的初始化与常用操作。
 * 大屏为“全局背景地图 + 多页面叠加”模式，所有页面共用同一个地图实例，
 * 各自通过 group 管理自己的叠加物，便于切换页面时按组清除、互不干扰。
 */
class MapService {
    constructor() {
        this.map = null
        this.T = null
        // group -> 叠加物数组（含 marker / label / 图形 / 图层等）
        this.groups = Object.create(null)
    }

    /**
     * 初始化全局共享地图（在 ScreenLayout 中调用一次）。
     * @param {HTMLElement} container 地图容器 DOM
     * @param {object} options { center, zoom, minZoom, maxZoom, fitMinBounds }
     */
    async init(container, options = {}) {
        if (this.map) {
            this.checkResize()
            return this.map
        }
        // 只创建一次：后续调用（含 ready()）共用同一个初始化 Promise
        if (!this._initPromise) {
            this._initPromise = this._createMap(container, options)
        }
        return this._initPromise
    }

    async _createMap(container, options = {}) {
        const T = await loadTianditu()
        this.T = T
        const {
            center = NINGBO_CENTER,
            zoom = 11,
            minZoom = DEFAULT_MIN_ZOOM,
            maxZoom = DEFAULT_MAX_ZOOM,
            fitMinBounds,
            maxBounds = NINGBO_PAN_BOUNDS
        } = options

        this.map = new T.Map(container, { minZoom, maxZoom })
        this.map.centerAndZoom(new T.LngLat(center.lng, center.lat), zoom)
        this.checkResize()

        // 约束拖拽范围：限制在 Ningbo 周边（略大于全市），避免拖出太远
        this.setMaxBounds(maxBounds)

        // 指定边界时，动态计算“刚好容纳该区域”的缩放作为最小缩放，避免继续缩小露出空白
        if (fitMinBounds) {
            this.setMinZoomToFit(fitMinBounds)
        }

        return this.map
    }

    /**
     * 地图就绪 Promise：初始化进行中则等待完成；从未调用过 init 时直接拒绝。
     * 页面撒点前用它等待底图可用。
     */
    ready() {
        if (this.map) return Promise.resolve(this.map)
        return this._initPromise || Promise.reject(new Error('地图尚未初始化'))
    }

    /** 根据边界计算令其刚好入图的缩放等级并设为最小缩放（保留初始视图） */
    setMinZoomToFit(bounds) {
        if (!this.map) return
        const { minLng, minLat, maxLng, maxLat } = bounds
        try {
            const prevCenter = this.map.getCenter()
            const prevZoom = this.map.getZoom()
            this.map.setViewport([
                new this.T.LngLat(minLng, minLat),
                new this.T.LngLat(maxLng, maxLat)
            ])
            const fitZoom = this.map.getZoom()
            this.map.setMinZoom(Math.round(fitZoom))
            // 还原初始视图
            this.map.centerAndZoom(prevCenter, prevZoom)
        } catch (e) {
            // 某些版本无 setViewport 时，退回使用外部传入的 minZoom
            console.warn('setMinZoomToFit 失败，沿用默认 minZoom：', e)
        }
    }

    getMap() {
        return this.map
    }
    getT() {
        return this.T
    }
    isReady() {
        return !!this.map
    }
    checkResize() {
        if (this.map) this.map.checkResize()
    }

    // ---------------- 叠加物（撒点 / 图形 / 文字） ----------------
    /** 撒单个点，返回 marker；group 用于分组管理，便于按组清除 */
    addMarker(point, options = {}, group) {
        if (!this.map) return null
        const marker = new this.T.Marker(
            new this.T.LngLat(point.lng, point.lat),
            options
        )
        this.map.addOverLay(marker)
        return this._track(null, marker, group)
    }

    /** 批量撒点 */
    addMarkers(points = [], options = {}, group) {
        return points.map(p => this.addMarker(p, options, group))
    }

    // ---------------- POI（图标点 + 名称标签，页面通用撒点方式） ----------------
    /**
     * 生成 POI 图标：发光圆点（SVG data URI），无需切图资源。
     * @param {object} [options] { color 图标色, size 像素尺寸 }
     */
    createPoiIcon({ color = '#2f7cf3', size = 26 } = {}) {
        if (!this.T) return null
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40">` +
            `<circle cx="20" cy="20" r="15" fill="${color}" fill-opacity="0.25"/>` +
            `<circle cx="20" cy="20" r="8" fill="${color}" stroke="#ffffff" stroke-width="2.5"/>` +
            '</svg>'
        const iconUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
        return new this.T.Icon({
            iconUrl,
            iconSize: new this.T.Point(size, size),
            iconAnchor: new this.T.Point(size / 2, size / 2)
        })
    }

    /** 注入一次 POI 标签的公共样式（覆盖天地图 Label 默认白底样式） */
    _ensurePoiStyles() {
        if (this._poiStylesInjected || typeof document === 'undefined') return
        this._poiStylesInjected = true
        const style = document.createElement('style')
        style.textContent = [
            '.tdt-label{background:transparent!important;border:none!important;box-shadow:none!important;padding:0!important;}',
            '.map-poi-label{display:inline-block;transform:translateX(-50%);padding:2px 9px;border-radius:9px;',
            'background:rgba(255,255,255,0.92);border:1px solid rgba(47,124,243,0.55);color:#1b3a63;',
            'font-size:12px;line-height:16px;white-space:nowrap;box-shadow:0 2px 6px rgba(30,80,160,0.25);}'
        ].join('')
        document.head.appendChild(style)
    }

    /**
     * 撒一个 POI：图标点 + 名称标签 + 可选点击回调，全部计入 group。
     * @param {object} point { lng, lat, name, color, iconUrl, onClick }
     * @param {object} [options] { iconSize, labelOffsetY }
     * @param {string} [group] 分组名
     * @returns {{ marker, label }} marker / label（label 可能为 null）
     */
    addPoi(point, options = {}, group) {
        if (!this.map || !point) return null
        this._ensurePoiStyles()
        const lnglat = new this.T.LngLat(point.lng, point.lat)
        const icon = point.iconUrl
            ? new this.T.Icon({
                iconUrl: point.iconUrl,
                iconSize: new this.T.Point(options.iconSize || 26, options.iconSize || 26),
                iconAnchor: new this.T.Point((options.iconSize || 26) / 2, (options.iconSize || 26) / 2)
            })
            : this.createPoiIcon({ color: point.color, size: options.iconSize })

        const marker = new this.T.Marker(lnglat, icon ? { icon } : {})
        this.map.addOverLay(marker)
        const items = [this._track(null, marker, group)]

        if (point.name) {
            const offsetY = options.labelOffsetY != null ? options.labelOffsetY : 16
            const label = new this.T.Label({
                text: `<span class="map-poi-label">${point.name}</span>`,
                position: lnglat,
                offset: new this.T.Point(0, offsetY)
            })
            this.map.addOverLay(label)
            items.push(this._track(null, label, group))
        }

        if (typeof point.onClick === 'function') {
            marker.addEventListener('click', () => point.onClick(point))
        }

        return { marker, label: items[1] || null }
    }

    /**
     * 批量撒 POI（页面地图的通用入口）。
     * @param {Array} points [{ lng, lat, name, color, iconUrl, onClick }]
     * @param {object} [options] { iconSize, labelOffsetY }
     * @param {string} [group] 分组名（建议每个页面用 route name 作为 group）
     */
    addPois(points = [], options = {}, group) {
        return points.map(p => this.addPoi(p, options, group))
    }

    /** 通用叠加物：Label / Polygon / Polyline / Circle 等 T 覆盖物 */
    addOverlay(overlay, group) {
        if (!this.map || !overlay) return overlay
        this.map.addOverLay(overlay)
        return this._track(null, overlay, group)
    }

    /** 移除单个叠加物（同时从其所属 group 中剔除） */
    removeOverlay(overlay) {
        if (!this.map || !overlay) return
        this._removeItem(overlay)
        Object.keys(this.groups).forEach(k => {
            this.groups[k] = this.groups[k].filter(o => o !== overlay)
        })
    }

    /** 清除某一组的叠加物（建议每个页面用自己的 route name 作为 group） */
    clearGroup(group) {
        if (!this.map || !group) return
        const arr = this.groups[group]
        if (arr) arr.forEach(o => this._removeItem(o))
        delete this.groups[group]
    }

    /** 清除全部叠加物 */
    clearOverlays() {
        if (!this.map) return
        this.map.clearOverLays()
        this.groups = Object.create(null)
    }

    // ---------------- 图层（自定义瓦片图层 / 矢量图层等） ----------------
    addLayer(layer, group) {
        if (!this.map || !layer) return layer
        this.map.addLayer(layer)
        return this._track(null, layer, group)
    }

    removeLayer(layer) {
        if (!this.map || !layer) return
        this._removeItem(layer)
        Object.keys(this.groups).forEach(k => {
            this.groups[k] = this.groups[k].filter(o => o !== layer)
        })
    }

    // ---------------- 视图控制 ----------------
    setCenter(lng, lat) {
        if (this.map) {
            this.map.centerAndZoom(new this.T.LngLat(lng, lat), this.map.getZoom())
        }
    }
    setZoom(zoom) {
        if (this.map) this.map.setZoom(zoom)
    }
    panTo(lng, lat) {
        if (this.map) this.map.panTo(new this.T.LngLat(lng, lat))
    }
    getZoom() {
        return this.map ? this.map.getZoom() : null
    }
    /** 缩放到刚好容纳某边界 */
    fitBounds(bounds) {
        if (!this.map) return
        const { minLng, minLat, maxLng, maxLat } = bounds
        this.map.setViewport([
            new this.T.LngLat(minLng, minLat),
            new this.T.LngLat(maxLng, maxLat)
        ])
    }

    /** 限制拖拽范围（不可将地图平移出该边界之外） */
    setMaxBounds(bounds) {
        if (!this.map || !bounds) return
        try {
            const sw = new this.T.LngLat(bounds.minLng, bounds.minLat)
            const ne = new this.T.LngLat(bounds.maxLng, bounds.maxLat)
            this.map.setMaxBounds(new this.T.LngLatBounds(sw, ne))
        } catch (e) {
            console.warn('setMaxBounds 失败（当前地图版本可能不支持）：', e)
        }
    }

    // ---------------- 内部工具 ----------------
    _track(_ignored, item, group) {
        if (!item) return item
        const key = group || '__default__'
        ;(this.groups[key] || (this.groups[key] = [])).push(item)
        return item
    }
    _removeItem(item) {
        if (!this.map || !item) return
        try {
            this.map.removeOverLay(item)
        } catch (e) {
            /* 非 overlay 类型忽略 */
        }
        try {
            this.map.removeLayer(item)
        } catch (e) {
            /* 非 layer 类型忽略 */
        }
    }
}

export const mapService = new MapService()
export default mapService
