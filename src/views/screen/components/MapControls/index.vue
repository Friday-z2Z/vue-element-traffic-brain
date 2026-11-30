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
        <button type="button" class="screen-map-controls__btn" title="定位（回到初始视角）" aria-label="定位（回到初始视角）" @click="resetView">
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
 * 控件只调用 mapService 操作地图，不触碰页面其他内容；
 * 右侧面板收缩时由布局层更新 rightOffset，控件随之平滑右移。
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
            return toSize(this.topOffset)
        }
    },
    mounted() {
        document.addEventListener('fullscreenchange', this.handleFullscreenChange)
        document.addEventListener('webkitfullscreenchange', this.handleFullscreenChange)
        this.syncFullscreenState()
    },
    beforeDestroy() {
        document.removeEventListener('fullscreenchange', this.handleFullscreenChange)
        document.removeEventListener('webkitfullscreenchange', this.handleFullscreenChange)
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
        syncFullscreenState() {
            const mapEl = mapService.getContainer()
            const fullEl = document.fullscreenElement || document.webkitFullscreenElement
            this.isFullscreen = Boolean(mapEl && fullEl === mapEl)
        },
        handleFullscreenChange() {
            this.syncFullscreenState()
            setTimeout(() => mapService.checkResize(), 60)
        },
        toggleFullscreen() {
            const doc = document
            const mapEl = mapService.getContainer()
            if (!mapEl) return
            const fullEl = doc.fullscreenElement || doc.webkitFullscreenElement
            if (fullEl) {
                const exit = doc.exitFullscreen || doc.webkitExitFullscreen
                if (!exit) return
                const result = exit.call(doc)
                if (result && result.catch) result.catch(err => console.warn('[map] 退出全屏失败：', err))
                return
            }
            const request = mapEl.requestFullscreen || mapEl.webkitRequestFullscreen
            if (!request) {
                if (this.$message) this.$message.warning('当前浏览器不支持全屏')
                return
            }
            const result = request.call(mapEl)
            if (result && result.catch) result.catch(err => console.warn('[map] 地图全屏失败：', err))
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
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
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
