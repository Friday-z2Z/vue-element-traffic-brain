<template>
    <div
        class="vehicle-legend"
        :style="legendStyle"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
        @mouseenter="onOverlayEnter"
        @mouseleave="onOverlayLeave"
    >
        <div class="vehicle-legend__title">客运车辆</div>
        <div class="vehicle-legend__items">
            <div v-for="item in items" :key="item.key" class="vehicle-legend__item">
                <el-checkbox v-model="item.checked" />
                <i class="vehicle-legend__dot" :style="{ backgroundColor: item.color }" />
                <span class="vehicle-legend__label">{{ item.label }}</span>
            </div>
        </div>
        <div class="vehicle-legend__search">
            <el-input v-model="keyword" size="mini" placeholder="请输入车牌号/企业名称" clearable />
            <el-button type="primary" size="mini" @click="handleSearch">查询</el-button>
        </div>
    </div>
</template>

<script>
import { legendStore } from '../../../legendStore'
import preventMapDrag from '@/views/screen/mixins/preventMapDrag'

export default {
    name: 'FreightVehicleLegend',
    mixins: [preventMapDrag],
    props: {
        fullscreen: { type: Boolean, default: false }
    },
    data() {
        return {
            leftPanelCollapsed: false,
            sideWidth: 500
        }
    },
    computed: {
        items: {
            get() { return legendStore.vehicle.items },
            set(value) { legendStore.vehicle.items = value }
        },
        keyword: {
            get() { return legendStore.vehicle.keyword },
            set(value) { legendStore.vehicle.keyword = value }
        },
        // 与工程在线一致：普通实例跟随左面板收起状态；全屏实例贴地图左缘
        legendStyle() {
            const left = this.fullscreen
                ? 24
                : (this.leftPanelCollapsed ? 56 : (Number(this.sideWidth) || 500) + 56)
            return { left: `${left}px` }
        }
    },
    created() {
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onPanelCollapse)
        }
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onPanelCollapse)
        }
    },
    methods: {
        onPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.sideWidth = Number.isFinite(width) ? width : 500
            this.leftPanelCollapsed = Boolean(payload.leftCollapsed)
        },
        handleSearch() {
            this.$emit('search', this.keyword.trim())
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
