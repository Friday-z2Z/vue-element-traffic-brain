import mapService from '@/utils/map'

/**
 * 浮层防地图交互：天地图在地图容器的捕获阶段处理 mousedown / wheel，
 * 子元素的 .stop 拦不住；改用 T.Map.disableDrag / disableScrollWheelZoom
 * 在悬浮期间关闭拖拽与滚轮缩放，离开时恢复。
 * 用计数锁支持多个浮层同时存在（普通实例 + 全屏实例）。
 */
let dragLockCount = 0
let wheelLockCount = 0

function lock() {
    dragLockCount += 1
    wheelLockCount += 1
    const map = mapService.getMap()
    if (dragLockCount === 1 && map && typeof map.disableDrag === 'function') {
        map.disableDrag()
    }
    if (wheelLockCount === 1 && map && typeof map.disableScrollWheelZoom === 'function') {
        map.disableScrollWheelZoom()
    }
}

function unlock() {
    dragLockCount = Math.max(0, dragLockCount - 1)
    wheelLockCount = Math.max(0, wheelLockCount - 1)
    const map = mapService.getMap()
    if (dragLockCount === 0 && map && typeof map.enableDrag === 'function') {
        map.enableDrag()
    }
    if (wheelLockCount === 0 && map && typeof map.enableScrollWheelZoom === 'function') {
        map.enableScrollWheelZoom()
    }
}

export default {
    data() {
        return { overlayEnterCount: 0 }
    },
    methods: {
        onOverlayEnter() {
            this.overlayEnterCount += 1
            if (this.overlayEnterCount === 1) lock()
        },
        onOverlayLeave() {
            this.overlayEnterCount = Math.max(0, this.overlayEnterCount - 1)
            if (this.overlayEnterCount === 0) unlock()
        }
    },
    beforeDestroy() {
        if (this.overlayEnterCount > 0) {
            this.overlayEnterCount = 0
            unlock()
        }
    }
}
