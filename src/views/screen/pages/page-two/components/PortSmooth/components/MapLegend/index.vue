<template>
    <div
        class="port-legend"
        :style="legendStyle"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
        @mouseenter="onOverlayEnter"
        @mouseleave="onOverlayLeave"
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
import { legendStore } from '../../../legendStore'
import preventMapDrag from '@/views/screen/mixins/preventMapDrag'

export default {
    name: 'PortMapLegend',
    mixins: [preventMapDrag],
    props: {
        // 全屏实例锚在地图容器内，定位贴左；普通实例跟随左侧面板
        fullscreen: { type: Boolean, default: false }
    },
    data() {
        return {
            leftPanelCollapsed: false,
            sideWidth: 500
        }
    },
    computed: {
        groups: {
            get() { return legendStore.port.groups },
            set(value) { legendStore.port.groups = value }
        },
        keyword: {
            get() { return legendStore.port.keyword },
            set(value) { legendStore.port.keyword = value }
        },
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
