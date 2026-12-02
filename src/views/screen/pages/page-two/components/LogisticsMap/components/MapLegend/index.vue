<template>
    <div
        class="logistics-legend"
        :style="legendStyle"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
        @mouseenter="onOverlayEnter"
        @mouseleave="onOverlayLeave"
    >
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
            <el-button type="primary" size="mini" @click="handleSearch">查询</el-button>
        </div>
    </div>
</template>

<script>
import { legendStore } from '../../../legendStore'
import preventMapDrag from '@/views/screen/mixins/preventMapDrag'

export default {
    name: 'LogisticsMapLegend',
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
        groups: {
            get() { return legendStore.logistics.groups },
            set(value) { legendStore.logistics.groups = value }
        },
        keyword: {
            get() { return legendStore.logistics.keyword },
            set(value) { legendStore.logistics.keyword = value }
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
