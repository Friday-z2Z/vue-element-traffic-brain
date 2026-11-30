/**
 * 页面地图接入 mixin（配合 utils/map 的 mapService 使用）。
 *
 * 大屏是「全局背景地图 + 多页面叠加」模式：每个页面撒自己的一批 POI，
 * 都通过 mapService 的公共方法（addPois / clearGroup）完成，页面只提供点位配置。
 *
 * 页面覆盖 pageMapConfig() 返回配置即可：
 *   pageMapConfig() {
 *       return pageMap            // { group, points }，来自本页 ./map
 *   }
 * - mounted / activated：自动「清同组旧点 → 撒新点」（幂等，重复调用安全）
 * - deactivated / beforeDestroy：自动清除本页 POI，互不干扰
 * - 地图未就绪时等待全局 screen-map-ready 事件后再撒
 */
import { mapService } from '@/utils/map'

export default {
    mounted() {
        this._tryRenderPageMap()
    },
    activated() {
        this._tryRenderPageMap()
    },
    deactivated() {
        this.clearPageMap()
    },
    beforeDestroy() {
        this._mapPageDestroyed = true
        if (this.$EventBus) {
            this.$EventBus.$off('screen-map-ready', this._onMapReady)
        }
        this.clearPageMap()
    },
    methods: {
        _tryRenderPageMap() {
            if (mapService.isReady()) {
                this.renderPageMap()
                return
            }
            if (this.$EventBus) {
                this.$EventBus.$off('screen-map-ready', this._onMapReady)
                this.$EventBus.$on('screen-map-ready', this._onMapReady)
            }
        },
        _onMapReady() {
            if (this.$EventBus) {
                this.$EventBus.$off('screen-map-ready', this._onMapReady)
            }
            this.renderPageMap()
        },
        /**
         * 页面点位配置，页面按需覆盖。
         * @returns {{ group: string, points: Array, options?: object }|null} 无点位返回 null
         */
        pageMapConfig() {
            return null
        },
        /** 撒本页 POI（先清同组旧点，幂等） */
        async renderPageMap() {
            const config = this.pageMapConfig()
            if (!config || !Array.isArray(config.points) || !config.points.length) return
            try {
                await mapService.ready()
            } catch (e) {
                console.warn('[map] 地图未就绪，跳过撒点：', e && e.message)
                return
            }
            if (this._mapPageDestroyed) return
            mapService.clearGroup(config.group)
            this._mapPagePoints = mapService.addPois(config.points, config.options || {}, config.group)
        },
        /**
         * 清除本页 POI。
         * @param {string} [group] 显式指定分组；页面配置已变化时用它清理旧点位
         */
        clearPageMap(group) {
            const config = this.pageMapConfig()
            const targetGroup = group || (config && config.group)
            if (targetGroup) mapService.clearGroup(targetGroup)
            this._mapPagePoints = null
        }
    }
}
