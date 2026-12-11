<template>
    <div
        class="vehicle-legend"
        :style="legendStyle"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
    >
        <div class="vehicle-legend__title">{{ isHeavy ? '货运车辆' : '客运车辆' }}</div>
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
import { pickData } from '../../../../utils'

const HEAVY_ITEMS = [
    { key: 'loaded', label: '在线重车', color: '#2D87FF', checked: true },
    { key: 'empty', label: '在线空车', color: '#22C6F0', checked: true },
    { key: 'gray', label: '灰色车辆', color: '#A8B4C8', checked: true },
    { key: 'enterprise', label: '运输企业', color: '#F5A623', checked: true },
    { key: 'district', label: '区县底图', color: '#2D87FF', checked: true },
    { key: 'flow', label: '市域货运流向', color: '#F5A623', checked: true }
]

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
        visibleItems() {
            return this.isHeavy ? this.heavyItems : this.items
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
            this.$nextTick(() => this.emitVisibility())
        }
    },
    mounted() {
        this.emitVisibility()
    },
    created() {
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    methods: {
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
            this.$emit('search', this.keyword.trim())
            // TODO 地图点位查询预留：已接入货运地图要素接口（车辆在线视图），返回结果绘制到地图待联调
            const keyword = this.keyword.trim()
            this.searching = true
            getMapFeatures({ mapView: 'vehicles', keyword, page: 1, pageSize: 100 })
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
