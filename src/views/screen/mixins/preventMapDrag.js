import mapService from '@/utils/map'

/**
 * 浮层防地图拖拽：天地图在地图容器的捕获阶段处理 mousedown，
 * 子元素的 .stop 拦不住；改用 T.Map.disableDrag/enableDrag 在悬浮期间关闭拖拽。
 * 用计数锁支持多个浮层同时存在（普通实例 + 全屏实例）。
 */
let dragLockCount = 0

function lockDrag() {
    dragLockCount += 1
    if (dragLockCount === 1) {
        const map = mapService.getMap()
        if (map && typeof map.disableDrag === 'function') map.disableDrag()
    }
}

function unlockDrag() {
    dragLockCount = Math.max(0, dragLockCount - 1)
    if (dragLockCount === 0) {
        const map = mapService.getMap()
        if (map && typeof map.enableDrag === 'function') map.enableDrag()
    }
}

export default {
    data() {
        return { _dragLockedBySelf: false }
    },
    methods: {
        onOverlayEnter() {
            if (this._dragLockedBySelf) return
            this._dragLockedBySelf = true
            lockDrag()
        },
        onOverlayLeave() {
            if (!this._dragLockedBySelf) return
            this._dragLockedBySelf = false
            unlockDrag()
        }
    },
    beforeDestroy() {
        this.onOverlayLeave()
    }
}
