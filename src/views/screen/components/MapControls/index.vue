<template>
    <div
        class="screen-map-controls"
        :style="{ right: rightStyle, top: topStyle }"
        @click.stop
        @mousedown.stop
        @touchstart.stop
        @dblclick.stop
    >
        <button type="button" class="screen-map-controls__btn" title="放大" aria-label="放大" @click="zoomIn">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </button>
        <button type="button" class="screen-map-controls__btn" title="缩小" aria-label="缩小" @click="zoomOut">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
        </button>
        <button
            type="button"
            class="screen-map-controls__btn"
            title="定位（回到初始视角）"
            aria-label="定位（回到初始视角）"
            @click="resetView"
        >
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="7" />
                <circle cx="12" cy="12" r="2.5" />
            </svg>
        </button>
        <button
            type="button"
            class="screen-map-controls__btn"
            :title="isFullscreen ? '退出全屏' : '全屏'"
            :aria-label="isFullscreen ? '退出全屏' : '全屏'"
            @click="toggleFullscreen"
        >
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path v-if="isFullscreen" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
                <path v-else d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
        </button>
    </div>
</template>

<script>
import mapService from '@/utils/map'

const toSize = value => typeof value === 'number' ? `${value}px` : value

/**
 * 地图悬浮控件：放大、缩小、定位（回到初始宁波视角）、全屏。
 * 全屏采用 CSS 模拟：只切换布局状态，不调用原生 Fullscreen API，
 * 避免 top layer 隔离导致浮层与 Element 弹层（日期/下拉）被遮挡或无法交互。
 */
export default {
    name: 'ScreenMapControls',
    props: {
        rightOffset: { type: [Number, String], default: 516 },
        topOffset: { type: [Number, String], default: 110 }
    },
    data() {
        return {
            isFullscreen: false
        }
    },
    computed: {
        rightStyle() {
            return toSize(this.rightOffset)
        },
        topStyle() {
            // 全屏时贴地图右上角
            if (this.isFullscreen) return '16px'
            return toSize(this.topOffset)
        }
    },
    created() {
        if (this.$EventBus) this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
    },
    beforeDestroy() {
        if (this.$EventBus) this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
    },
    methods: {
        zoomIn() {
            mapService.zoomIn()
        },
        zoomOut() {
            mapService.zoomOut()
        },
        resetView() {
            mapService.resetView()
        },
        onMapFullscreen(active) {
            this.isFullscreen = Boolean(active)
        },
        toggleFullscreen() {
            this.isFullscreen = !this.isFullscreen
            if (this.$EventBus) this.$EventBus.$emit('screen-map-fullscreen', this.isFullscreen)
            setTimeout(() => mapService.checkResize(), 60)
        }
    }
}
</script>

<style lang="scss" scoped>
.screen-map-controls {
    position: absolute;
    z-index: 1100;
    display: flex;
    flex-direction: column;
    pointer-events: auto;
    overflow: hidden;
    border: 1px solid $screen-module-border;
    border-radius: 8px;
    background: $--color-white;
    box-shadow: 0 4px 10px rgba(36, 60, 96, 0.14);
    transition: right 0.35s ease;

    &__btn {
        width: 34px;
        height: 34px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        border-radius: 0;
        background: transparent;
        color: $screen-text-body;
        cursor: pointer;
        transition: background 0.18s ease, color 0.18s ease;

        & + & {
            border-top: 1px solid $screen-card-border;
        }

        &:hover {
            background: rgba($screen-blue, 0.08);
            color: $screen-blue;
        }

        &:active {
            background: rgba($screen-blue, 0.16);
        }

        svg {
            width: 16px;
            height: 16px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.8;
            stroke-linecap: round;
            stroke-linejoin: round;
        }
    }
}
</style>
