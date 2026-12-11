<template>
    <div
        class="vehicle-legend"
        :style="legendStyle"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
    >
        <div class="vehicle-legend__title">{{ legendTitle }}</div>
        <div class="vehicle-legend__items">
            <div v-for="item in visibleItems" :key="item.key" class="vehicle-legend__item">
                <el-checkbox v-model="item.checked" @change="emitVisibility" />
                <i
                    :class="[
                        'vehicle-legend__dot',
                        { 'is-enterprise': item.key === 'enterprise', 'is-line': item.key === 'flow' }
                    ]"
                    :style="{ backgroundColor: item.color }"
                />
                <span class="vehicle-legend__label">{{ item.label }}</span>
            </div>
        </div>
        <div class="vehicle-legend__search">
            <el-input v-model="keyword" size="mini" :placeholder="isHeavy ? '请输入车牌号/企业名' : '请输入车牌号/企业名称'" clearable />
            <el-button type="primary" size="mini" :loading="searching" @click="handleSearch">{{ isHeavy ? '搜索' : '查询' }}</el-button>
        </div>
        <el-button v-if="isHeavy" type="primary" size="mini" class="vehicle-legend__track" @click="$emit('track-query')">
            一键追踪查询
        </el-button>
    </div>
</template>

<script>
import { getMapFeatures } from '@/api/screen/freight'
import { getMapLayers } from '@/api/screen/freight-topic'
import { pickData } from '../../../../utils'

const HEAVY_ITEMS = [
    { key: 'loaded', label: '在线重车', color: '#2D87FF', checked: true },
    { key: 'empty', label: '在线空车', color: '#22C6F0', checked: true },
    { key: 'gray', label: '灰色车辆', color: '#A8B4C8', checked: true },
    { key: 'enterprise', label: '运输企业', color: '#F5A623', checked: true },
    { key: 'district', label: '区县底图', color: '#2D87FF', checked: true },
    { key: 'flow', label: '市域货运流向', color: '#F5A623', checked: true }
]

// 专题 key → 后端图层字典 mapView（重载普货与涉港集卡在库里用的是 heavy/container）
const MAP_VIEW_BY_TOPIC = {
    danger: 'danger',
    general: 'heavy',
    port: 'container',
    network: 'network',
    ship: 'ship'
}

// 专题图例名称，与底部切换栏保持一致
const TOPIC_TITLES = {
    danger: '危险运输',
    general: '货运车辆',
    port: '涉港集卡',
    network: '网络货运',
    ship: '货运船舶'
}

const INITIAL_ITEMS = [
    { key: 'bus', label: '公交车', color: '#2D87FF', checked: false },
    { key: 'rail', label: '轨道交通', color: '#1E3A5F', checked: true },
    { key: 'cruise-taxi', label: '巡游出租车', color: '#FF8A3D', checked: true },
    { key: 'online-taxi', label: '网约出租车', color: '#7FA9F5', checked: true },
    { key: 'shared-bike', label: '互联网租赁自行车(电动车)', color: '#2FBF9B', checked: true },
    { key: 'public-bike', label: '公共自行车', color: '#9DB4D6', checked: true },
    { key: 'coach', label: '两客车', color: '#4B93F5', checked: true },
    { key: 'ship', label: '客运船舶', color: '#22C6F0', checked: true }
]

export default {
    name: 'FreightVehicleLegend',
    props: {
        activeTopic: { type: String, default: '' }
    },
    data() {
        return {
            items: INITIAL_ITEMS.map(item => ({ ...item })),
            heavyItems: HEAVY_ITEMS.map(item => ({ ...item })),
            // 专题图例：由后端图层字典按 mapView 返回，接口不可用时退回空列表
            layerItems: [],
            keyword: '',
            // 查询请求 loading：请求期间查询按钮转圈
            searching: false,
            leftPanelCollapsed: false,
            sideWidth: 500,
            isMapFullscreen: false
        }
    },
    computed: {
        isHeavy() {
            return this.activeTopic === 'general'
        },
        isTopic() {
            return Boolean(this.activeTopic && this.activeTopic !== 'general')
        },
        legendTitle() {
            if (!this.activeTopic) return '客运车辆'
            return TOPIC_TITLES[this.activeTopic] || '货运车辆'
        },
        visibleItems() {
            if (this.activeTopic === 'general') return this.heavyItems
            if (this.activeTopic) return this.layerItems
            return this.items
        },
        // 与工程在线一致：普通实例跟随左面板收起状态；全屏实例贴地图左缘
        legendStyle() {
            const left = this.isMapFullscreen
                ? 16
                : (this.leftPanelCollapsed ? 56 : (Number(this.sideWidth) || 500) + 56)
            return { left: `${left}px` }
        }
    },
    watch: {
        activeTopic() {
            this.loadLayers()
            this.$nextTick(() => this.emitVisibility())
        }
    },
    created() {
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    mounted() {
        this.loadLayers()
        this.emitVisibility()
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    methods: {
        // 专题图例按后端图层字典生成；重载普货沿用一键追踪的固定图例
        async loadLayers() {
            if (!this.activeTopic || this.activeTopic === 'general') {
                this.layerItems = []
                return
            }
            const mapView = MAP_VIEW_BY_TOPIC[this.activeTopic] || this.activeTopic
            const res = await getMapLayers({ mapView, page: 1, pageSize: 100 }).catch(() => null)
            const data = pickData(res) || {}
            const list = Array.isArray(data.list) ? data.list : []
            this.layerItems = list
                .filter(item => item && item.layer)
                // 原型：in_legend=0 的层（流向）常开不进图例
                .filter(item => item.inLegend === undefined || item.inLegend === null || Number(item.inLegend) !== 0)
                .map(item => ({
                    key: item.layer,
                    label: item.layerName || item.layer,
                    color: item.color || '#2D87FF',
                    checked: Number(item.defaultVisible) !== 0,
                    sortOrder: Number(item.sortOrder) || 0
                }))
                .sort((a, b) => a.sortOrder - b.sortOrder)
        },
        emitVisibility() {
            const visibility = {}
            this.visibleItems.forEach(item => {
                visibility[item.key] = item.checked
            })
            this.$emit('legend-visibility', visibility)
        },
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        },
        onPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.sideWidth = Number.isFinite(width) ? width : 500
            this.leftPanelCollapsed = Boolean(payload.leftCollapsed)
        },
        handleSearch() {
            const keyword = this.keyword.trim()
            this.$emit('search', keyword)
            if (!keyword) return
            // 重载普货沿用一键追踪的车辆视图；其余专题按当前专题的图例名单逐层查
            this.searching = true
            const mapView = this.activeTopic && this.activeTopic !== 'general'
                ? (MAP_VIEW_BY_TOPIC[this.activeTopic] || this.activeTopic)
                : 'vehicles'
            getMapFeatures({ mapView, keyword, page: 1, pageSize: 100 })
                .then(res => pickData(res))
                .then(list => {
                    this.$emit('search-result', list)
                })
                .catch(err => {
                    console.warn('[物畅其流] 货运地图要素接口请求失败', err)
                    this.$emit('search-result', null)
                })
                .finally(() => {
                    this.searching = false
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
