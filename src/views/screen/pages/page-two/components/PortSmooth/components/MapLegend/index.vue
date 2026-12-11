<template>
    <div
        class="port-legend"
        :class="{ 'is-collapsed': !expanded }"
        :style="legendStyle"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
    >
        <!-- 默认收起：只显示图层入口按钮，避免浮层默认展开遮盖地图 -->
        <button
            v-if="!expanded"
            type="button"
            class="port-legend__trigger"
            @click="expanded = true"
        >
            <i class="el-icon-map-location" /><span>图层</span>
        </button>
        <template v-else>
            <button type="button" class="port-legend__close" aria-label="收起" @click="expanded = false">×</button>
            <section v-for="group in groups" :key="group.title" class="port-legend__group">
                <div class="port-legend__group-title">{{ group.title }}</div>
                <div v-for="item in group.items" :key="item.key" class="port-legend__item">
                    <el-checkbox v-model="item.checked" @change="renderFeatures" />
                    <i class="port-legend__dot" :style="{ backgroundColor: item.color }" />
                    <span class="port-legend__label">{{ item.label }}</span>
                </div>
            </section>

            <div class="port-legend__search">
                <el-input v-model="keyword" size="mini" placeholder="请输入车牌号/名称" clearable />
                <el-button
                    type="primary"
                    size="mini"
                    :loading="searching"
                    @click="handleSearch"
                >查询</el-button>
            </div>
            <div v-if="mapMessage" class="port-legend__message">{{ mapMessage }}</div>
        </template>
    </div>
</template>

<script>
import { getMapFeatures } from '@/api/screen/freight'
import { pickData } from '../../../../utils'
import { mapService } from '@/utils/map'

const MAP_GROUP = 'port-smooth-features'
const LAYER_ALIASES = { parking: ['parking', 'parking_lot', 'parkinglot', 'truck_parking', '停车场', '集卡停车场'], yard: ['yard', 'container_yard', '堆场'], port: ['port', 'port_area', '港区'], heat: ['heat', 'heatmap', 'heat_map', 'congestion', '车辆聚集热力', '热力'] }
const COLORS = { parking: '#2F6BFF', yard: '#FF9A3D', port: '#22C7A5', heat: '#F26D6D' }

function layerKey(layer) {
    const value = String(layer || '').trim().toLowerCase().replace(/[ -]/g, '_')
    return Object.keys(LAYER_ALIASES).find(key => LAYER_ALIASES[key].includes(value))
}

function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
}

const GROUPS = [
    {
        title: '设施节点',
        items: [
            { key: 'parking', label: '集卡停车场', color: '#2F6BFF', checked: true },
            { key: 'yard', label: '堆场', color: '#FF9A3D', checked: true },
            { key: 'port', label: '港区', color: '#22C7A5', checked: true }
        ]
    },
    {
        title: '运行状态',
        items: [
            { key: 'heat', label: '车辆聚集热力', color: '#F26D6D', checked: true }
        ]
    }
]

export default {
    name: 'PortMapLegend',
    data() {
        return {
            groups: GROUPS.map(group => ({
                ...group,
                items: group.items.map(item => ({ ...item }))
            })),
            keyword: '',
            // 图层面板默认收起，点击"图层"按钮展开，避免默认遮盖地图
            expanded: false,
            // 查询请求 loading（查询按钮转圈）
            searching: false,
            features: [],
            mapMessage: '',
            leftPanelCollapsed: false,
            sideWidth: 500,
            isMapFullscreen: false
        }
    },
    computed: {
        legendStyle() {
            const left = this.isMapFullscreen
                ? 16
                : (this.leftPanelCollapsed ? 56 : (Number(this.sideWidth) || 500) + 56)
            return { left: `${left}px` }
        }
    },
    created() {
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
            this.$EventBus.$on('screen-map-ready', this.renderFeatures)
        }
    },
    activated() {
        this._mapActive = true
        this.loadFeatures('')
    },
    deactivated() {
        this._mapActive = false
        this._requestVersion = (this._requestVersion || 0) + 1
        this.searching = false
        mapService.clearGroup(MAP_GROUP)
    },
    beforeDestroy() {
        this._mapActive = false
        this._requestVersion = (this._requestVersion || 0) + 1
        mapService.clearGroup(MAP_GROUP)
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
            this.$EventBus.$off('screen-map-ready', this.renderFeatures)
        }
    },
    methods: {
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        },
        onPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.sideWidth = Number.isFinite(width) ? width : 500
            this.leftPanelCollapsed = Boolean(payload.leftCollapsed)
        },
        handleSearch() {
            this.loadFeatures(this.keyword.trim(), true)
        },
        async loadFeatures(keyword, focus = false) {
            const version = this._requestVersion = (this._requestVersion || 0) + 1
            this.searching = true
            this.mapMessage = ''
            try {
                const rows = []
                let page = 1
                let total = 0
                do {
                    const response = await getMapFeatures({ mapView: 'port', keyword, page, pageSize: 100 })
                    const data = pickData(response)
                    if (!data && response && response.meta && response.meta.dataState === 'NO_DATA') break
                    if (!data || !Array.isArray(data.list)) throw new Error('地图要素数据格式无效')
                    rows.push(...data.list)
                    total = Number(data.total) || 0
                    if (!data.list.length) break
                    page++
                } while (rows.length < total)
                if (!this._mapActive || version !== this._requestVersion) return
                this.features = rows
                this.renderFeatures()
                const valid = rows.filter(row => this.featurePoint(row))
                const unknown = rows.filter(row => !layerKey(row.layer)).length
                if (!rows.length) this.mapMessage = keyword ? '未查询到匹配的地图要素' : '暂无港区地图要素数据'
                else if (!valid.length) this.mapMessage = '地图要素缺少有效坐标或图层类型'
                else if (unknown) this.mapMessage = `${unknown} 条地图要素的图层类型未识别`
                else this.mapMessage = `共 ${valid.length} 个地图要素`
                if (focus && valid.length && mapService.isReady()) {
                    const points = valid.map(row => this.featurePoint(row))
                    if (points.length === 1) mapService.panTo(points[0].lng, points[0].lat)
                    else mapService.fitBounds({ minLng: Math.min(...points.map(p => p.lng)), maxLng: Math.max(...points.map(p => p.lng)), minLat: Math.min(...points.map(p => p.lat)), maxLat: Math.max(...points.map(p => p.lat)) })
                }
            } catch (err) {
                if (!this._mapActive || version !== this._requestVersion) return
                this.features = []
                mapService.clearGroup(MAP_GROUP)
                this.mapMessage = '地图要素加载失败，请重试'
                console.warn('[甬港畅通] 地图要素加载失败', err)
            } finally {
                if (version === this._requestVersion) this.searching = false
            }
        },
        featurePoint(row) {
            if (row.longitude == null || row.longitude === '' || row.latitude == null || row.latitude === '') return null
            const lng = Number(row.longitude)
            const lat = Number(row.latitude)
            const key = layerKey(row.layer)
            if (!key || !Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lng) > 180 || Math.abs(lat) > 90 || (lng === 0 && lat === 0)) return null
            return { lng, lat, key }
        },
        renderFeatures() {
            if (!this._mapActive || !mapService.isReady()) return
            mapService.clearGroup(MAP_GROUP)
            const enabled = this.groups.reduce((keys, group) => keys.concat(group.items.filter(item => item.checked).map(item => item.key)), [])
            this.features.forEach(row => {
                const point = this.featurePoint(row)
                if (!point || !enabled.includes(point.key)) return
                const weight = row.weight == null || row.weight === '' ? '' : ` ${escapeHtml(row.weight)}辆`
                const name = escapeHtml(row.name || row.registrationNo || row.recordCode || '')
                if (point.key === 'heat') {
                    const T = mapService.getT()
                    const circle = new T.Circle(new T.LngLat(point.lng, point.lat), 350, { color: COLORS.heat, weight: 1, opacity: 0.4, fillColor: COLORS.heat, fillOpacity: 0.22 })
                    mapService.addOverlay(circle, MAP_GROUP)
                }
                mapService.addPoi({ lng: point.lng, lat: point.lat, name: name + (point.key === 'heat' ? weight : ''), color: COLORS[point.key] }, { iconSize: 26 }, MAP_GROUP)
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
.port-legend__message { margin-top: 8px; color: #7589a7; font-size: 12px; line-height: 1.5; }
</style>
