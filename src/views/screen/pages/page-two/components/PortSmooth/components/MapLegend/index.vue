<template>
    <div
        class="port-legend"
        :style="legendStyle"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
    >
        <section v-for="group in groups" :key="group.title" class="port-legend__group">
            <div class="port-legend__group-title">{{ group.title }}</div>
            <div v-for="item in group.items" :key="item.key" class="port-legend__item">
                <el-checkbox v-model="item.checked" />
                <i class="port-legend__dot" :style="{ backgroundColor: item.color }" />
                <span class="port-legend__label">{{ item.label }}</span>
            </div>
        </section>

        <div class="port-legend__search">
            <el-input v-model="keyword" size="mini" placeholder="请输入车牌号/名称" clearable />
            <el-button type="primary" size="mini" @click="handleSearch">查询</el-button>
        </div>
    </div>
</template>

<script>
import { getMapFeatures } from '@/api/screen/freight'
import { pickData } from '../../../../utils'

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
        }
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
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
            this.$emit('search', this.keyword.trim())
            // TODO 地图点位查询预留：已接入货运地图要素接口，返回结果绘制到地图待联调
            const keyword = this.keyword.trim()
            getMapFeatures({ mapView: 'port', keyword, page: 1, pageSize: 100 })
                .then(res => pickData(res))
                .then(list => {
                    this.$emit('search-result', list)
                })
                .catch(err => {
                    console.warn('[物畅其流] 货运地图要素接口请求失败', err)
                    this.$emit('search-result', null)
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
