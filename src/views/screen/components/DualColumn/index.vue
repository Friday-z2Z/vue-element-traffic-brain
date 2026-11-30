<template>
    <div
        class="screen-dual-column"
        :class="{ 'is-left-collapsed': leftCollapsed, 'is-right-collapsed': rightCollapsed }"
        :style="columnStyle"
    >
        <div class="screen-dual-column__side screen-dual-column__side--left">
            <slot name="left" />
        </div>
        <div class="screen-dual-column__side screen-dual-column__side--right">
            <slot name="right" />
        </div>

        <button
            type="button"
            class="screen-dual-column__handle screen-dual-column__handle--left"
            :class="{ 'is-collapsed': leftCollapsed }"
            :style="{ backgroundImage: `url('${handleLeft}')` }"
            :aria-label="leftCollapsed ? '展开左侧面板' : '收起左侧面板'"
            @click="leftCollapsed = !leftCollapsed"
        />
        <button
            type="button"
            class="screen-dual-column__handle screen-dual-column__handle--right"
            :class="{ 'is-collapsed': rightCollapsed }"
            :style="{ backgroundImage: `url('${handleRight}')` }"
            :aria-label="rightCollapsed ? '展开右侧面板' : '收起右侧面板'"
            @click="rightCollapsed = !rightCollapsed"
        />
    </div>
</template>

<script>
import handleLeft from '@/assets/common/handle-panel-left.png'
import handleRight from '@/assets/common/handle-panel-right.png'

const toSize = v => typeof v === 'number' ? `${v}px` : v

// 大屏通用「左 - 地图透出 - 右」双列布局，内置左右折叠把手与动画。
// 左右面板内容通过 #left / #right 插槽传入，列宽、列间距、面板间距可配置。
export default {
    name: 'ScreenDualColumn',
    props: {
        // 单侧列宽
        sideWidth: { type: [String, Number], default: 500 },
        // 左右列之间的地图透出间距
        gap: { type: [String, Number], default: 20 },
        // 单列内多个面板之间的间距
        panelGap: { type: [String, Number], default: 12 }
    },
    data() {
        return {
            leftCollapsed: false,
            rightCollapsed: false,
            handleLeft,
            handleRight
        }
    },
    computed: {
        columnStyle() {
            return {
                '--dual-side-width': toSize(this.sideWidth),
                '--dual-gap': toSize(this.gap),
                '--dual-panel-gap': toSize(this.panelGap)
            }
        }
    },
    watch: {
        leftCollapsed: 'notifyCollapse',
        rightCollapsed: 'notifyCollapse',
        sideWidth: 'notifyCollapse'
    },
    mounted() {
        this.notifyCollapse()
    },
    activated() {
        this.notifyCollapse()
    },
    methods: {
        // 通知外层同步地图控件与搜索卡位置：右侧控件贴右面板，搜索卡贴左面板
        notifyCollapse() {
            if (!this.$EventBus) return
            this.$EventBus.$emit('screen-right-panel-collapse', {
                collapsed: this.rightCollapsed,
                leftCollapsed: this.leftCollapsed,
                rightCollapsed: this.rightCollapsed,
                sideWidth: this.sideWidth
            })
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
