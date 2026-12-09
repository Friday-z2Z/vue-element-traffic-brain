import { loadTianditu } from '../tianditu'

// 地图初始中心；不设置行政边界与缩放限制，地图可自由拖拽、缩放
export const NINGBO_CENTER = { lng: 121.55, lat: 29.875 }

/**
 * 地图服务（单例）：封装天地图实例的初始化与常用操作。
 * 大屏为“全局背景地图 + 多页面叠加”模式，所有页面共用同一个地图实例，
 * 各自通过 group 管理自己的叠加物，便于切换页面时按组清除、互不干扰。
 */
class MapService {
    constructor() {
        this.map = null
        this.T = null
        this.container = null
        this.initialView = { center: { ...NINGBO_CENTER }, zoom: 12 }
        // group -> 叠加物数组（含 marker / label / 图形 / 图层等）
        this.groups = Object.create(null)
        // group -> code -> POI 引用，供搜索结果联动高亮
        this.poiRefs = Object.create(null)
    }

    /**
     * 初始化全局共享地图（在 ScreenLayout 中调用一次）。
     * 不设置 minZoom / maxZoom / maxBounds，地图可自由缩放与拖拽。
     * @param {HTMLElement} container 地图容器 DOM
     * @param {object} options { center, zoom }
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
            zoom = 12
        } = options

        this.container = container
        this.initialView = { center: { ...center }, zoom }
        this.map = new T.Map(container)
        this.map.centerAndZoom(new T.LngLat(center.lng, center.lat), zoom)
        this.checkResize()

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

    getMap() {
        return this.map
    }
    getT() {
        return this.T
    }
    getContainer() {
        return this.container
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

    // ---------------- POI（图标点 + 名称标签 + 悬浮卡片，页面通用撒点方式） ----------------
    /**
     * 生成 POI 图标（SVG data URI），无需切图资源。
     * @param {object} [options] { color 图标色, size 像素尺寸, shape 'dot' | 'pin', active 是否高亮 }
     */
    createPoiIcon({ color = '#2f7cf3', size = 26, shape = 'dot', active = false } = {}) {
        if (!this.T) return null
        const svg = shape === 'pin'
            ? `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40">` +
                `${active ? `<circle cx="20" cy="18" r="17" fill="${color}" fill-opacity="0.22"/>` : ''}` +
                `<path d="M20 2C11.7 2 5 8.7 5 17c0 10.5 15 21 15 21s15-10.5 15-21C35 8.7 28.3 2 20 2z" ` +
                `fill="${color}" stroke="#fff" stroke-width="2.5"/>` +
                `<circle cx="20" cy="17" r="6" fill="#fff"/></svg>`
            : `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40">` +
                `<circle cx="20" cy="20" r="15" fill="${color}" fill-opacity="0.25"/>` +
                `<circle cx="20" cy="20" r="8" fill="${color}" stroke="#ffffff" stroke-width="2.5"/></svg>`
        const iconUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
        // 水滴尖端在 SVG 95% 高度处，锚点必须与其对齐，放大后才不会偏移
        const anchorY = shape === 'pin' ? size * 0.95 : size / 2
        return new this.T.Icon({
            iconUrl,
            iconSize: new this.T.Point(size, size),
            iconAnchor: new this.T.Point(size / 2, anchorY)
        })
    }

    /** 注入一次 POI 标签的公共样式（覆盖天地图 Label 默认白底样式） */
    _ensurePoiStyles() {
        if (this._poiStylesInjected || typeof document === 'undefined') return
        this._poiStylesInjected = true
        const style = document.createElement('style')
        style.textContent = [
            '.tdt-label{background:transparent!important;border:none!important;box-shadow:none!important;padding:0!important;pointer-events:none!important;line-height:0!important;}',
            // 天地图绘制工具的鼠标跟随提示（tdt-label1）：官方样式固定 height:16px 导致文字溢出，
            // 放开为自适应尺寸并加内边距
            '.tdt-label1{width:auto!important;height:auto!important;white-space:nowrap!important;line-height:20px!important;padding:2px 8px!important;}',
            '.map-poi-label{display:inline-block;transform:translateX(-50%);padding:2px 9px;border-radius:9px;',
            'background:rgba(255,255,255,0.92);border:1px solid rgba(47,124,243,0.55);color:#1b3a63;',
            'font-size:12px;line-height:16px;white-space:nowrap;box-shadow:0 2px 6px rgba(30,80,160,0.25);}',
            // 轨迹起终点标签：无底色无边框，仅保留加粗文字与浅色描边
            '.map-poi-label--plain{padding:0;border:0;border-radius:0;background:transparent;',
            'box-shadow:none;font-weight:700;text-shadow:0 1px 2px rgba(255,255,255,0.95);}',
            // 悬浮卡片是地图容器上的自管 DOM（不进天地图 pane，无层级之争），
            // z-index 需高于地图全部 pane（markerPane 600 / infoWindowPane 700 / control 800）
            '.map-poi-float{position:absolute;left:0;top:0;z-index:900;display:none;pointer-events:none;}',
            '.map-poi-tooltip{width:400px;background:#fff;border:1px solid rgba(255,255,255,.96);border-radius:8px;',
            'box-shadow:0 2px 8px rgba(0,20,60,.22);padding:12px 14px;color:#1C2439;box-sizing:border-box;overflow:hidden;',
            'font:12px/1.5 "Microsoft YaHei",sans-serif;pointer-events:none;}',
            '.map-poi-tooltip__head{display:flex;flex-direction:column;gap:6px;margin-bottom:8px;}',
            '.map-poi-tooltip__title{min-width:0;font-size:14px;font-weight:700;line-height:1.35;',
            'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
            '.map-poi-tooltip__tags{display:flex;flex-wrap:wrap;gap:4px;}',
            '.map-poi-tooltip__tag{flex:0 0 auto;height:20px;padding:0 8px;border-radius:4px;',
            'background:rgba(44,135,255,.10);color:#2C87FF;font-size:12px;font-weight:700;',
            'display:inline-flex;align-items:center;white-space:nowrap;}',
            '.map-poi-tooltip__tag--danger{background:rgba(244,63,94,.10);color:#F43F5E;}',
            '.map-poi-tooltip__grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 16px;margin-bottom:8px;}',
            '.map-poi-tooltip__row{display:flex;gap:4px;min-width:0;color:#5681A3;}',
            '.map-poi-tooltip__row span{flex:0 0 auto;white-space:nowrap;}',
            '.map-poi-tooltip__row b{flex:1;min-width:0;color:#1C2439;font-weight:700;',
            'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
            '.map-poi-tooltip__desc{border-top:1px solid #E7F1FE;padding-top:8px;color:#414F6A;',
            'white-space:normal;word-break:break-word;}',
            '.map-poi-tooltip__desc em{font-style:normal;color:#5681A3;margin-right:4px;}',
            // 轻量提示（区县面悬浮等）：内容自适应宽度，不占 400px
            '.map-poi-tooltip--mini{width:auto;min-width:126px;padding:9px 12px;}',
            '.map-mini-tip__title{margin-bottom:5px;color:#1C2439;font-size:13px;font-weight:700;line-height:18px;}',
            '.map-mini-tip__row{display:flex;align-items:center;justify-content:space-between;gap:16px;',
            'color:#5681A3;font-size:12px;line-height:19px;white-space:nowrap;}',
            '.map-mini-tip__row b{color:#1668DC;font-weight:700;}',
            // 企业点位小圆点（独立类名，不影响已有样式；悬停放大）
            '.ent-dot-icon{background:transparent!important;border:0!important;}',
            '.ent-dot{display:block;box-sizing:border-box;border-radius:50%;border:1px solid rgba(255,255,255,.9);',
            'opacity:.82;cursor:pointer;transition:transform .16s ease,opacity .16s ease,box-shadow .16s ease;}',
            '.ent-dot:hover{transform:scale(1.5);opacity:1;border-color:#fff;box-shadow:0 0 0 2px rgba(44,135,255,.22);}',
            '.tdt-marker-icon{transition:width .22s ease,height .22s ease,margin-left .22s ease,margin-top .22s ease;}',
            // 区域绘制：端点小圆圈（白底蓝边，与原型一致）+ 地图顶部提示条
            '.map-draw-vertex-icon{background:transparent!important;border:0!important;}',
            '.map-draw-vertex{display:block;width:10px;height:10px;border-radius:50%;background:#fff;border:2px solid #2C87FF;box-sizing:border-box;}'
        ].join('')
        document.head.appendChild(style)
    }

    /**
     * 撒一个 POI：图标点 + 名称标签 + 可选悬浮卡片 + 点击回调，全部计入 group。
     * 悬浮卡片是地图容器上的自管 DOM（参考原型 .pcard 方案），不进天地图 pane，
     * 永远盖在点位之上，位置水平居中于点位上方，顶部空间不足时落到下方并钳制在地图范围内。
     * @param {object} point { lng, lat, name, color, iconUrl, iconShape, tooltip, code, onClick }
     * @param {object} [options] { iconSize, labelOffsetX, labelOffsetY, labelClass }
     * @param {string} [group] 分组名
     * @returns {{ marker, label, tooltip }} 对应叠加物（label 可能为 null；tooltip 已由 mapService 自管）
     */
    addPoi(point, options = {}, group) {
        if (!this.map || !point) return null
        this._ensurePoiStyles()
        const lnglat = new this.T.LngLat(point.lng, point.lat)
        const size = options.iconSize || 26
        const shape = point.iconShape || options.iconShape || 'dot'
        const icon = point.iconUrl
            ? new this.T.Icon({
                iconUrl: point.iconUrl,
                iconSize: new this.T.Point(size, size),
                iconAnchor: new this.T.Point(size / 2, shape === 'pin' ? size * 0.95 : size / 2)
            })
            : this.createPoiIcon({ color: point.color, size, shape })

        const marker = new this.T.Marker(lnglat, icon ? { icon } : {})
        this.map.addOverLay(marker)
        const items = [this._track(null, marker, group)]
        let label = null

        if (point.name) {
            const offsetX = options.labelOffsetX != null ? options.labelOffsetX : 0
            const offsetY = options.labelOffsetY != null ? options.labelOffsetY : 16
            label = new this.T.Label({
                text: `<span class="map-poi-label${options.labelClass ? ` ${options.labelClass}` : ''}">${point.name}</span>`,
                position: lnglat,
                offset: new this.T.Point(offsetX, offsetY)
            })
            this.map.addOverLay(label)
            items.push(this._track(null, label, group))
        }

        if (point.tooltip) {
            const anchor = { iconSize: size, iconShape: shape }
            marker.addEventListener('mouseover', () => this.showPoiFloat(point, anchor))
            marker.addEventListener('mouseout', () => this.hidePoiFloat())
        }

        if (typeof point.onClick === 'function') {
            marker.addEventListener('click', () => point.onClick(point))
        }

        if (point.code) {
            const key = group || '__default__'
            if (!this.poiRefs[key]) this.poiRefs[key] = Object.create(null)
            this.poiRefs[key][point.code] = {
                point,
                options: Object.assign({}, options),
                marker,
                label,
                tooltip: null
            }
        }

        return { marker, label, tooltip: null }
    }

    // ---------------- 区域绘制（T.PolygonTool 单例：页面与全屏搜索共用同一工具与图形） ----------------
    /** 获取/创建多边形绘制工具（单例）。监听由调用方自行 addEventListener/removeEventListener */
    ensurePolygonTool() {
        if (!this.map || !this.T || !this.T.PolygonTool) return null
        if (!this._polygonTool) {
            this._polygonTool = new this.T.PolygonTool(this.map, {
                color: '#2C87FF',
                weight: 2,
                opacity: 0.9,
                lineStyle: 'dashed',
                fillColor: '#2C87FF',
                fillOpacity: 0.2
            })
        }
        return this._polygonTool
    }

    getPolygonTool() {
        return this._polygonTool || null
    }

    /** 清空已绘制的多边形。T.PolygonTool.clear 内部依赖 enable 后才创建的图层（jP），
     *  工具未开启过时调用会报错，这里统一容错 */
    clearPolygonGraphics() {
        const tool = this._polygonTool
        if (!tool || typeof tool.clear !== 'function') return
        try {
            tool.clear()
        } catch (e) {
            // 工具尚未开启过、无已绘制图形时忽略
        }
    }

    /** 渲染绘制端点小圆圈（白底蓝边，与原型一致），随取点实时重绘（与绘制工具同为单例管理） */
    renderDrawVertices(lnglats) {
        if (!this.map || !this.T) return
        this._ensurePoiStyles()
        this.clearDrawVertices()
        this._drawVertexMarkers = (lnglats || []).map(p => {
            const marker = new this.T.Marker(new this.T.LngLat(p.lng, p.lat), {
                icon: new this.T.DivIcon({
                    html: '<span class="map-draw-vertex"></span>',
                    className: 'map-draw-vertex-icon',
                    iconSize: new this.T.Point(10, 10),
                    iconAnchor: new this.T.Point(5, 5)
                })
            })
            this.map.addOverLay(marker)
            return marker
        })
    }

    clearDrawVertices() {
        if (!this.map || !this._drawVertexMarkers) return
        this._drawVertexMarkers.forEach(marker => {
            try { this.map.removeOverLay(marker) } catch (e) { /* 已移除时忽略 */ }
        })
        this._drawVertexMarkers = []
    }

    // ---------------- POI 悬浮卡片（自管 DOM，参考原型 .pcard 方案） ----------------
    /** 确保悬浮卡片 DOM 存在，并随地图移动/缩放同步位置 */
    _ensurePoiFloat() {
        if (this._poiFloat || !this.container) return
        // 卡片按容器绝对定位，容器必须是定位上下文
        if (getComputedStyle(this.container).position === 'static') {
            this.container.style.position = 'relative'
        }
        const el = document.createElement('div')
        el.className = 'map-poi-float'
        this.container.appendChild(el)
        this._poiFloat = el
        this._poiFloatVisible = false
        if (this.map.addEventListener) {
            this._poiFloatSync = () => {
                if (this._poiFloatVisible) this._positionPoiFloat()
            }
            ;['move', 'moveend', 'zoom', 'zoomend'].forEach(evt => {
                this.map.addEventListener(evt, this._poiFloatSync)
            })
        }
    }

    /** 经纬度 → 地图容器内像素坐标（Web 墨卡托，256px 瓦片） */
    _lngLatToContainerPixel(lng, lat) {
        const center = this.map.getCenter()
        const centerLng = typeof center.getLng === 'function' ? center.getLng() : center.lng
        const centerLat = typeof center.getLat === 'function' ? center.getLat() : center.lat
        const scale = 256 * Math.pow(2, this.map.getZoom())
        const px = value => ((value + 180) / 360) * scale
        const py = value => {
            const rad = (value * Math.PI) / 180
            return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * scale
        }
        return {
            x: px(lng) - px(centerLng) + this.container.clientWidth / 2,
            y: py(lat) - py(centerLat) + this.container.clientHeight / 2
        }
    }

    /** 水平居中显示在图标上方（底边距图标顶边 10px），顶部空间不足时改到点位下方，整体钳制在容器内 */
    _positionPoiFloat() {
        if (!this._poiFloat || !this._poiFloatPoint) return
        const el = this._poiFloat
        const pos = this._lngLatToContainerPixel(this._poiFloatPoint.lng, this._poiFloatPoint.lat)
        const W = el.offsetWidth
        const H = el.offsetHeight
        const w = this.container.clientWidth
        const h = this.container.clientHeight
        // 水平：以点位为中心，超出容器边界时钳制
        let x = pos.x - W / 2
        x = Math.max(8, Math.min(x, w - W - 8))
        // 垂直：浮窗底边 = 图标顶边上方 10px（水滴 pin 锚在尖端、圆点 dot 锚在中心）
        const anchor = this._poiFloatAnchor || { iconSize: 26, iconShape: 'dot' }
        const iconAbove = anchor.iconShape === 'pin' ? anchor.iconSize * 0.95 : anchor.iconSize / 2
        let y = pos.y - H - iconAbove - 10
        if (y < 8) y = pos.y + iconAbove + 16
        y = Math.max(8, Math.min(y, h - H - 8))
        el.style.left = x + 'px'
        el.style.top = y + 'px'
    }

    /** 显示 POI 悬浮卡片（内容为 point.tooltip 的 HTML；anchor 为图标尺寸/形状，用于计算间隙） */
    showPoiFloat(point, anchor) {
        if (!point || !point.tooltip || !this.container) return
        this._ensurePoiFloat()
        const tipClass = point.tooltipClass ? `map-poi-tooltip ${point.tooltipClass}` : 'map-poi-tooltip'
        this._poiFloat.innerHTML = `<div class="${tipClass}">${point.tooltip}</div>`
        this._poiFloatPoint = point
        this._poiFloatAnchor = anchor || null
        this._poiFloatVisible = true
        this._poiFloat.style.display = 'block'
        this._positionPoiFloat()
    }

    /**
     * 只更新悬浮卡片的锚点（内容不变时不再重写 innerHTML），
     * 用于 mousemove 这类高频场景（如区县面悬浮提示跟随光标）。
     */
    movePoiFloat(lng, lat) {
        if (!this._poiFloat || !this._poiFloatVisible) return
        this._poiFloatPoint = { lng, lat }
        this._positionPoiFloat()
    }

    /** 隐藏 POI 悬浮卡片 */
    hidePoiFloat() {
        if (this._poiFloat) {
            this._poiFloat.style.display = 'none'
        }
        this._poiFloatVisible = false
        this._poiFloatPoint = null
    }

    /**
     * 批量撒 POI（页面地图的通用入口）。
     * @param {Array} points [{ lng, lat, name, color, iconUrl, onClick }]
     * @param {object} [options] { iconSize, labelOffsetX, labelOffsetY, labelClass }
     * @param {string} [group] 分组名（建议每个页面用 route name 作为 group）
     */
    addPois(points = [], options = {}, group) {
        return points.map(p => this.addPoi(p, options, group))
    }

    /** 按业务编码高亮某组 POI（code 可传单个编码或编码数组；其他点位恢复常态） */
    highlightPoi(group, code) {
        const refs = this.poiRefs[group || '__default__'] || {}
        const codes = Array.isArray(code) ? code : [code]
        Object.keys(refs).forEach(key => {
            const ref = refs[key]
            const active = codes.indexOf(key) >= 0
            const size = ref.options.iconSize || 26
            const shape = ref.point.iconShape || ref.options.iconShape || 'dot'
            const icon = this.createPoiIcon({
                color: ref.point.color,
                size: active ? size + 8 : size,
                shape,
                active
            })
            if (icon && typeof ref.marker.setIcon === 'function') {
                ref.marker.setIcon(icon)
            }
        })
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
        delete this.poiRefs[group]
        this.hidePoiFloat()
    }

    /** 清除全部叠加物 */
    clearOverlays() {
        if (!this.map) return
        this.map.clearOverLays()
        this.groups = Object.create(null)
        this.poiRefs = Object.create(null)
        this.hidePoiFloat()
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
    zoomIn() {
        if (this.map) this.map.zoomIn()
    }
    zoomOut() {
        if (this.map) this.map.zoomOut()
    }
    /** 回到初始化时的宁波点位与缩放级别 */
    resetView() {
        if (!this.map || !this.T) return
        const { center, zoom } = this.initialView
        this.map.centerAndZoom(new this.T.LngLat(center.lng, center.lat), zoom)
    }
    /** 缩放到刚好容纳某边界 */
    fitBounds(bounds, options) {
        if (!this.map) return
        const { minLng, minLat, maxLng, maxLat } = bounds
        this.map.setViewport([
            new this.T.LngLat(minLng, minLat),
            new this.T.LngLat(maxLng, maxLat)
        ], options)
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
