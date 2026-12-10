<template>
    <div
        class="logistics-legend"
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
            class="logistics-legend__trigger"
            @click="expanded = true"
        >
            <i class="el-icon-map-location" /><span>图层</span>
        </button>
        <template v-else>
            <button type="button" class="logistics-legend__close" aria-label="收起" @click="expanded = false">×</button>
            <section v-for="group in groups" :key="group.title" class="logistics-legend__group">
                <div class="logistics-legend__group-title">{{ group.title }}</div>
                <div
                    v-for="item in group.items"
                    :key="item.key"
                    class="logistics-legend__item"
                >
                    <el-checkbox v-model="item.checked" />
                    <i class="logistics-legend__dot" :style="{ backgroundColor: item.color }" />
                    <span class="logistics-legend__label">{{ item.label }}</span>
                </div>
            </section>

            <div class="logistics-legend__search">
                <el-input v-model="keyword" size="mini" placeholder="请输入名称" clearable />
                <el-button
                    type="primary"
                    size="mini"
                    :loading="searching"
                    @click="handleSearch"
                >查询</el-button>
            </div>
        </template>
    </div>
</template>

<script>
import { getMapFeatures } from '@/api/screen/freight'
import { pickData } from '../../../../utils'

const GROUPS = [
    {
        title: '设施节点',
        items: [
            { key: 'rail', label: '铁路场站', color: '#2F6BFF', checked: true },
            { key: 'port', label: '货运码头', color: '#22C7A5', checked: true },
            { key: 'road', label: '公路场站', color: '#FF9A3D', checked: true },
            { key: 'network', label: '网络货运平台', color: '#7B5CFF', checked: true }
        ]
    },
    {
        title: '线路与底数',
        items: [
            { key: 'highway', label: '高速出入口', color: '#F5A623', checked: true },
            { key: 'district', label: '区县底数', color: '#70AAFF', checked: true }
        ]
    }
]

export default {
    name: 'LogisticsMapLegend',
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
            this.searching = true
            getMapFeatures({ mapView: 'logistics', keyword, page: 1, pageSize: 100 })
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
