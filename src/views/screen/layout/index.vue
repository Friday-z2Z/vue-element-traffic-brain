<template>
    <div
        ref="screen"
        class="screen-layout-container"
        :class="[
            $route.name === '-screen-pages-manage-index' ? 'pointer-events-none' : 'screen-layout-container_bg',
            { 'map-pass': mapPass, 'no-map': hideMap, 'is-map-fullscreen': isMapFullscreen }
        ]"
    >
        <!-- 天地图背景层：铺满整个屏幕（含头部之下），头部横幅与两侧面板浮于其上 -->
        <div ref="tdtMap" class="screen-tianditu" />
        <!-- 左右两侧渐变淡出遮罩（带轻微模糊），让地图边缘过渡更柔和 -->
        <div class="screen-tianditu-mask screen-tianditu-mask--left" />
        <div class="screen-tianditu-mask screen-tianditu-mask--right" />
        <div v-if="hasBackground" id="animate-bg" class="screen-layout-container-bg" :style="backgroundStyle" />
        <div class="ScreenAdapter" :style="style">
            <div class="screen-layout">
                <div class="screen-layout-header pointer-events-auto">
                    <ScreenHeader />
                </div>
                <div class="screen-layout-content">
                    <transition name="fade-transform" mode="out-in">
                        <router-view />
                    </transition>
                </div>
            </div>
            <ScreenMapControls
                v-if="mapPass && !hideMap && rightPanelVisible"
                :right-offset="mapControlsRight"
            />
        </div>
    </div>
</template>

<script>
import { debounce } from '@/utils'
import { mapService, NINGBO_CENTER } from '@/utils/map'
import { ScreenHeader, ScreenMapControls } from '../components'
import 'animate.css'
import animate from '@/mixins/animate'

export default {
    name: 'ScreenLayout',
    components: {
        ScreenHeader,
        ScreenMapControls
    },
    mixins: [animate],
    props: {
        width: {
            type: String,
            default: '1920'
        },
        height: {
            type: String,
            default: '1080'
        }
    },
    data() {
        return {
            style: {
                width: this.width + 'px',
                height: this.height + 'px',
                transform: 'scale(1) translate(-50%, -50%)'
            },
            backgroundStyle: {},
            hasBackground: true,
            rightPanelVisible: false,
            rightPanelCollapsed: false,
            rightPanelWidth: 500,
            isMapFullscreen: false,
            forceHideMap: false
        }
    },
    computed: {
        // 这些页面采用「左右面板 + 中间地图透出」布局，内容层不拦截地图交互。
        // page-one（内畅外联）、page-three（人享其行）、page-two（物畅其流）、
        // page-four（企业智服）、page-five（交通应急）均采用该布局。
        mapPass() {
            if (this.forceHideMap) return false
            const path = this.$route.path || ''
            return ['page-one', 'page-two', 'page-three', 'page-four', 'page-five'].some(key => path.indexOf(key) !== -1)
        },
        // 机关智治使用整页大背景，不显示天地图底图与两侧遮罩
        hideMap() {
            return this.forceHideMap || (this.$route.path || '').indexOf('page-six') !== -1
        },
        // 控件默认位于右侧面板左边并留出把手与间距；面板收缩/全屏后跟随到屏幕右侧
        mapControlsRight() {
            if (this.isMapFullscreen) return 16
            return this.rightPanelCollapsed ? 24 : this.rightPanelWidth + 56
        }
    },
    watch: {
        '$route.meta.background': {
            handler(newVal, oldVal) {
                this.applyBackgroundStyle(newVal || (oldVal || ''))
                if (newVal !== oldVal) {
                    if (newVal) this.hasBackground = true
                    this.$nextTick(() => {
                        this.animateCSS('#animate-bg', newVal ? 'slideInUp' : 'slideOutDown').then(() => {
                            if (this.isDestroyed || newVal) return
                            this.backgroundStyle = {}
                            this.hasBackground = false
                            this.showTimer = setTimeout(() => {
                                if (!this.isDestroyed) this.hasBackground = true
                            }, 0)
                        })
                    })
                }
            },
            immediate: true
        },
        hideMap() {
            this.applyBackgroundStyle(this.$route.meta.background)
        },
        // 从机关智治进入其它页面时，地图容器刚恢复可见，主动触发一次 resize
        '$route.path'() {
            if (!this.hideMap) {
                this.$nextTick(() => {
                    setTimeout(() => this.onMapResize(), 350)
                })
            }
        }
    },
    created() {
        this.$EventBus.$on('screen-right-panel-collapse', this.onRightPanelCollapse)
        this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
        this.$EventBus.$on('screen-map-visibility', this.onMapVisibility)
    },
    mounted() {
        this.initMap()
        this.isDestroyed = false
        this.initTimer = setTimeout(() => {
            if (this.isDestroyed || !this.$refs['screen']) return
            this.setScale()
            this.resizeHandler = debounce(this.setScale, 500)
            this.$Erd.listenTo(this.$refs['screen'], () => {
                if (this.isDestroyed) return
                this.resizeHandler()
                this.onMapResize()
            })
        }, 500)
        window.addEventListener('resize', this.onMapResize)
    },
    beforeDestroy() {
        this.isDestroyed = true
        this.$EventBus.$off('screen-right-panel-collapse', this.onRightPanelCollapse)
        this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
        this.$EventBus.$off('screen-map-visibility', this.onMapVisibility)
        clearTimeout(this.initTimer)
        clearTimeout(this.showTimer)
        window.removeEventListener('resize', this.onMapResize)
        if (this.resizeHandler && this.resizeHandler.cancel) this.resizeHandler.cancel()
        if (this.$refs['screen']) this.$Erd.uninstall(this.$refs['screen'])
    },
    methods: {
        applyBackgroundStyle(background) {
            // 整页背景（机关智治 / 靶向处置）不加左右压暗遮罩
            const overlay = this.hideMap
                ? ''
                : 'linear-gradient(to right, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.15) 30%, transparent, rgba(0, 0, 0, 0.15) 70%, rgba(0, 0, 0, 1) 100%), '
            this.backgroundStyle = background ? {
                background: `${overlay}url(${background}) no-repeat center center`
            } : {}
        },
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        },
        onMapVisibility(payload = {}) {
            this.forceHideMap = !payload.visible
        },
        onRightPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.rightPanelWidth = Number.isFinite(width) ? width : 500
            this.rightPanelCollapsed = Boolean(payload.collapsed)
            this.rightPanelVisible = true
        },
        // 初始化天地图（逻辑在地图服务层 mapService 中，这里只负责触发并传入容器）
        initMap() {
            if (!this.$refs.tdtMap) return
            mapService
                .init(this.$refs.tdtMap, {
                    center: NINGBO_CENTER,
                    zoom: 12
                })
                .then(() => {
                    if (this.$EventBus) this.$EventBus.$emit('screen-map-ready')
                })
                .catch((err) => {
                    console.error('天地图初始化失败：', err)
                })
        },
        onMapResize() {
            mapService.checkResize()
        },
        getScale() {
            const w = this.$refs.screen.offsetWidth / this.width
            const h = this.$refs.screen.offsetHeight / this.height
            return w < h ? w : h
        },
        setScale() {
            const scale = this.getScale()
            this.style.transform =
				'scale(' + scale + ') translate(-50%, -50%)'
        }
    }
}
</script>
<style lang='scss' scoped>
@import './index.scss';
// 机关智治等整页背景页面不显示地图与两侧遮罩。
// 用 visibility 而不是 display:none，保证地图容器仍有尺寸，切回其它页面时不会因 0 尺寸变空白。
.screen-layout-container.no-map {
    .screen-tianditu,
    .screen-tianditu-mask {
        visibility: hidden;
    }
}
// 天地图背景层：铺满整个屏幕（含头部之下），头部横幅与两侧面板浮于其上
.screen-tianditu {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1;
    // 全屏时只让地图铺满屏幕，其他大屏内容不进入全屏层
    &:fullscreen,
    &:-webkit-full-screen {
        width: 100vw;
        height: 100vh;
    }
}
// 左右两侧渐变淡出遮罩：位于内容层(面板)之下、地图之上。
// 宽度覆盖两侧面板区域，渐变+模糊透过半透明面板(rgba 0.6)显出，
// 面板保持清晰可交互，仅从面板背后透出边缘淡出效果。
.screen-tianditu-mask {
    position: absolute;
    top: 0;
    bottom: 0;
    width: var(--tdt-side-width, 550px);
    z-index: 1;
    pointer-events: none;
    &--left {
        left: 0;
        background: linear-gradient(270deg, transparent 0%, #A9C6EE 100%);
    }
    &--right {
        right: 0;
        background: linear-gradient(90deg, transparent 0%, #A9C6EE 100%);
    }
}
.ScreenAdapter {
    height: 100%;
    transform-origin: 0 0;
    position: absolute;
    left: 50%;
    top: 50%;
    z-index: 2;
    transition: 0.3s;
    overflow: hidden;
}
</style>
<style lang="scss">
@import '../common.scss';

// 中间区域地图可交互：内容层（头部/内容/适配容器）默认不接收事件，事件穿透到
// 下方全局天地图背景；仅面板、头部、二级菜单重新开启交互（此处必须非 scoped，
// 否则 .screen-panel / .page-one-menu / .second-menu 等其它组件元素无法被匹配）。
// pointer-events 可继承，故子元素默认继承 none，只需对可交互元素显式 auto。
.screen-layout-container.map-pass {
    .screen-layout,
    .screen-layout-content,
    .ScreenAdapter {
        pointer-events: none;
    }
    .screen-layout-header,
    .screen-panel,
    .second-menu,
    .screen-segmenter,
    .el-segmenter-wrapper,
    .enterprise-control-bar,
    .screen-dual-column__handle {
        pointer-events: auto;
    }
}

// CSS 模拟全屏：不进入浏览器 top layer，地图与所有浮层仍在同一 DOM 树，
// Element 弹层（日期/下拉）可正常挂载，事件也不会被全屏层隔离。
// 只隐藏大屏 UI 外壳，露出已经铺满的天地图；浮层（搜索卡/轨迹查询/图例）保留。
.screen-layout-container.is-map-fullscreen {
    .screen-layout-header,
    .screen-dual-column__side,
    .screen-dual-column__handle,
    .screen-tianditu-mask,
    .second-menu,
    .transport-switch-bar,
    .map-dock,
    .passenger-online-page__dock,
    .passenger-perspective-page__dock,
    .enterprise-control-bar {
        display: none !important;
    }

    // 全屏时图例统一贴左下角 16px（货运车船在线原为 72px，为切换栏让位）
    .vehicle-legend,
    .port-legend,
    .logistics-legend,
    .map-legend {
        bottom: 16px !important;
    }

    // 搜索卡 / 轨迹查询原本 absolute 锚在有 20px 左内边距的页面容器内，
    // 图例是 fixed 锚在适配容器；全屏时统一改为 fixed，保证 left/top 边距一致。
    .map-search,
    .track-query {
        position: fixed !important;
    }

    .screen-layout-content {
        padding-top: 0;
    }
}
</style>
