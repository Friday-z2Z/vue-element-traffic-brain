<template>
    <div
        class="vehicle-legend"
        :class="{ 'is-collapsed': !expanded }"
        :style="legendStyle"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
    >
        <button v-if="!expanded" type="button" class="vehicle-legend__trigger" @click="expanded = true"><i class="el-icon-map-location" /><span>图层</span></button>
        <template v-else>
            <button type="button" class="vehicle-legend__close" aria-label="收起图层" @click="expanded = false">×</button>
            <div class="vehicle-legend__title">客运车辆</div>
            <div class="vehicle-legend__items">
                <template v-for="item in visibleItems">
                    <div :key="item.key" class="vehicle-legend__item">
                        <el-checkbox
                            v-model="item.checked"
                            :indeterminate="item.indeterminate"
                            @change="handleParentChange(item)"
                        />
                        <!-- 客运船舶模式：圆点 / 三角 (AIS) 图标 -->
                        <i
                            v-if="item.shape"
                            :class="['vehicle-legend__shape', `is-${item.shape}`]"
                            :style="shapeStyle(item)"
                        />
                        <i v-else class="vehicle-legend__dot" :style="{ backgroundColor: item.color }" />
                        <span class="vehicle-legend__label">{{ item.label }}</span>
                    </div>
                    <!-- 树模式：除公交车外带子节点的项均展开（公交车子节点仅公交车 tab 展示） -->
                    <div
                        v-for="child in visibleChildren(item)"
                        :key="`${item.key}-${child.key}`"
                        class="vehicle-legend__item is-child"
                    >
                        <el-checkbox v-model="child.checked" @change="handleChildChange(item)" />
                        <span class="vehicle-legend__label">{{ child.label }}</span>
                    </div>
                </template>
            </div>
            <div class="vehicle-legend__search">
                <el-input v-model="keyword" size="mini" :placeholder="activeKey === 'shared-bike' ? '车辆编号/运营平台' : '请输入车牌号/企业名称'" clearable @keyup.enter.native="handleSearch" />
                <el-button type="primary" size="mini" :loading="searching" @click="handleSearch">查询</el-button>
            </div>
        </template>
    </div>
</template>

<script>
import { getMapFeatures } from '@/api/screen/freight'
import { getTravelMapFeatures } from '@/api/screen/travel'
import { setBikePoints } from '../../../../legendMap'

// 与 page-two utils.pickData 同语义：提取接口 data，空数据/请求失败同视为 null
const pickData = res => (res && res.data && !(res.meta && res.meta.dataState === 'NO_DATA') ? res.data : null)

// 图例树配置：key 与底部 MapDock tab 一一对应；
// 树模式下除公交车外的子节点在任意 tab 均展开，公交车的子节点（公交车/公交站点）仅在公交车 tab 下展示
const LEGEND_TREE = [
    {
        key: 'rail',
        label: '轨道交通',
        color: '#1E3A5F',
        children: [
            { key: 'rail-station', label: '站点' },
            { key: 'rail-line', label: '线路' }
        ]
    },
    {
        key: 'bus',
        label: '公交车',
        color: '#2D87FF',
        children: [
            { key: 'bus-vehicle', label: '公交车' },
            { key: 'bus-station', label: '公交站点' }
        ]
    },
    { key: 'cruise-taxi', label: '巡游出租车', color: '#FF8A3D' },
    { key: 'online-taxi', label: '网约出租车', color: '#7FA9F5' },
    {
        key: 'shared-bike',
        label: '互联网租赁自行车(电动车)',
        color: '#2FBF9B',
        children: [
            { key: 'bike', label: '单车' },
            { key: 'e-bike', label: '电单车' }
        ]
    },
    { key: 'public-bike', label: '公共自行车', color: '#9DB4D6' },
    {
        key: 'coach',
        label: '两客车',
        color: '#4B93F5',
        children: [
            { key: 'shuttle', label: '班车' },
            { key: 'chartered', label: '包车' }
        ]
    },
    { key: 'ship', label: '客运船舶', color: '#22C6F0' }
]

// 客运船舶 tab 专属图例（对照原型）：圆点客运停靠站 / 三角在航客船 (AIS) / 圆点客运航线，默认全部勾选
const SHIP_LEGEND_ITEMS = [
    { key: 'ship-ferry', label: '客运停靠站', color: '#2D87FF', shape: 'dot' },
    { key: 'ship-ais', label: '在航客船 (AIS)', color: '#FF8A3D', shape: 'triangle' },
    { key: 'ship-line', label: '客运航线', color: '#2D87FF', shape: 'dot' }
]

export default {
    name: 'PassengerVehicleLegend',
    props: {
        // 当前选中的底部 tab key：'' 为默认平铺模式，其余为树模式
        activeKey: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            items: this.buildItems(this.activeKey),
            keyword: '',
            expanded: false,
            // 查询请求 loading：请求期间查询按钮转圈
            searching: false,
            bikeRequest: 0,
            leftPanelCollapsed: false,
            sideWidth: 500,
            isMapFullscreen: false
        }
    },
    computed: {
        // 图例只保留当前专题的选项（含其子节点）；客运船舶用专属图例；无专题时显示平铺全部
        visibleItems() {
            if (!this.activeKey) return this.items
            if (this.activeKey === 'ship') return this.items
            return this.items.filter(item => item.key === this.activeKey)
        },
        // 与货运车船在线一致：普通实例跟随左面板收起状态；全屏实例贴地图左缘
        legendStyle() {
            const left = this.isMapFullscreen
                ? 16
                : (this.leftPanelCollapsed ? 56 : (Number(this.sideWidth) || 500) + 56)
            return { left: `${left}px` }
        }
    },
    watch: {
        // 切换 tab：重建图例勾选状态（树模式下选中当前 tab 及其子节点，默认平铺仅勾选公交车）
        activeKey: {
            immediate: true,
            handler(key) {
                this.bikeRequest++
                this.searching = false
                this.items = this.buildItems(key)
                if (key === 'shared-bike') {
                    this.keyword = ''
                    setBikePoints([])
                    this.loadBikes()
                }
                this.emitLegendVisibility()
            }
        }
    },
    created() {
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    activated() {
        this.emitLegendVisibility()
    },
    beforeDestroy() {
        this.bikeRequest++
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
        }
    },
    methods: {
        // 按模式构建图例勾选状态：客运船舶 tab 用专属图例；
        // 树模式选中当前 tab 及其子节点；默认平铺仅勾选公交车
        buildItems(activeKey) {
            if (activeKey === 'ship') {
                return SHIP_LEGEND_ITEMS.map(item => ({ ...item, checked: true }))
            }
            return LEGEND_TREE.map(item => {
                const selfActive = item.key === activeKey
                return {
                    ...item,
                    checked: activeKey ? selfActive : item.key === 'bus',
                    indeterminate: false,
                    children: (item.children || []).map(child => ({
                        ...child,
                        color: item.color,
                        checked: activeKey ? selfActive : false
                    }))
                }
            })
        },
        // 外层勾选：子节点全部同步勾选/取消
        handleParentChange(item) {
            (item.children || []).forEach(child => {
                child.checked = item.checked
            })
            item.indeterminate = false
            this.emitLegendVisibility()
        },
        // 子节点勾选变化：全选时父级勾选，部分选中时父级半选
        handleChildChange(item) {
            const children = item.children || []
            const checkedCount = children.filter(child => child.checked).length
            item.checked = checkedCount === children.length
            item.indeterminate = checkedCount > 0 && checkedCount < children.length
            this.emitLegendVisibility()
        },
        // 任意图例勾选变化都通知页面：取消勾选删对应点位，重新勾选再撒点
        emitLegendVisibility() {
            const visibility = {}
            this.items.forEach(item => {
                if (!this.activeKey) {
                    // 平铺模式：父项勾选代表整类点位
                    visibility[item.key] = Boolean(item.checked)
                    return
                }
                if (item.children && item.children.length) {
                    // 树模式：子节点各自控制对应点位
                    item.children.forEach(child => {
                        visibility[child.key] = Boolean(child.checked)
                    })
                } else {
                    visibility[item.key] = Boolean(item.checked)
                }
            })
            this.$emit('legend-visibility', visibility)
        },
        // 树模式下：除公交车外，带子节点的项在任意 tab 下都展开子节点；公交车仅在公交车 tab 展开
        visibleChildren(item) {
            if (!this.activeKey) return []
            if (item.key === 'bus') return item.key === this.activeKey ? item.children : []
            return item.children || []
        },
        // 图例图标：三角用描边配色，圆点用背景色
        shapeStyle(item) {
            if (item.shape === 'triangle') {
                return {
                    borderLeftColor: 'transparent',
                    borderRightColor: 'transparent',
                    borderTopColor: 'transparent',
                    borderBottomColor: item.color
                }
            }
            return { backgroundColor: item.color }
        },
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        },
        onPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.sideWidth = Number.isFinite(width) ? width : 500
            this.leftPanelCollapsed = Boolean(payload.leftCollapsed)
        },
        async loadBikes() {
            const id = ++this.bikeRequest
            this.searching = true
            try {
                const rows = []
                const keyword = this.keyword.trim()
                let page = 1
                do {
                    const res = await getTravelMapFeatures({ assetType: 'bike', page, pageSize: 100 })
                    if (id !== this.bikeRequest) return
                    const data = pickData(res)
                    if (!data || !data.list || !data.list.length) break
                    rows.push(...data.list)
                    if (rows.length >= data.total || !data.total) break
                    page++
                } while (id === this.bikeRequest)
                const count = setBikePoints(rows.filter(row => !keyword ||
                    [row.registrationNo, row.platformName, row.name].some(v => v && v.includes(keyword))))
                if (!count && keyword) this.$message.info('暂无匹配的车辆定位')
            } catch (e) {
                if (id === this.bikeRequest) setBikePoints([])
            } finally {
                if (id === this.bikeRequest) {
                    this.searching = false
                    this.emitLegendVisibility()
                }
            }
        },
        handleSearch() {
            if (this.activeKey === 'shared-bike') return this.loadBikes()
            this.$emit('search', this.keyword.trim())
            // TODO 地图点位查询预留：已接入地图要素接口（车辆在线视图），返回结果绘制到地图待联调
            const keyword = this.keyword.trim()
            this.searching = true
            getMapFeatures({ mapView: 'vehicles', keyword, page: 1, pageSize: 100 })
                .then(res => pickData(res))
                .then(list => {
                    this.$emit('search-result', list)
                })
                .catch(err => {
                    console.warn('[客运车船在线] 地图要素接口请求失败', err)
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
