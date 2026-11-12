<template>
    <div ref="screen" class="screen-layout-container" :class="$route.name === '-screen-pages-manage-index' ? 'pointer-events-none': 'screen-layout-container_bg'">
        <!-- 天地图背景层：整屏铺满，位于头部下方、两侧面板下方 -->
        <div ref="tdtMap" class="screen-tianditu" />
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
        </div>
    </div>
</template>

<script>
import { debounce } from '@/utils'
import { loadTianditu } from '@/utils/tianditu'
import { ScreenHeader } from '../components'
import 'animate.css'
import animate from '@/mixins/animate'

export default {
    name: 'ScreenLayout',
    components: {
        ScreenHeader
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
            map: null
        }
    },
    watch: {
        '$route.meta.background': {
            handler(newVal, oldVal) {
                const background = newVal || (oldVal || '')
                this.backgroundStyle = background ? {
                    background: `linear-gradient(to right, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.15) 30%, transparent, rgba(0, 0, 0, 0.15) 70%, rgba(0, 0, 0, 1) 100%), url(${background}) no-repeat center center`
                } : {}
                if (newVal !== oldVal) {
                    this.$nextTick(() => {
                        this.animateCSS('#animate-bg', newVal ? 'slideInUp' : 'slideOutDown').then(() => {
                            if (!newVal) {
                                this.backgroundStyle = {}
                                this.hasBackground = false
                                setTimeout(() => {
                                    this.hasBackground = true
                                }, 0)
                            }
                        })
                    })
                }
            },
            immediate: true
        }
    },
    mounted() {
        this.initMap()
        setTimeout(() => {
            this.setScale()
            const resizeHandler = debounce(this.setScale, 500)
            this.$Erd.listenTo(this.$refs['screen'], () => {
                resizeHandler()
                this.onMapResize()
            })
        }, 500)
        window.addEventListener('resize', this.onMapResize)
    },
    beforeDestroy() {
        window.removeEventListener('resize', this.onMapResize)
    },
    methods: {
        // 初始化天地图，中心点定位宁波（121.55, 29.875）
        initMap() {
            loadTianditu().then((T) => {
                if (!this.$refs.tdtMap || this.map) return
                this.map = new T.Map(this.$refs.tdtMap)
                this.map.centerAndZoom(new T.LngLat(121.55, 29.875), 11)
                this.$nextTick(() => this.map.checkResize())
            }).catch((err) => {
                console.error('天地图初始化失败：', err)
            })
        },
        onMapResize() {
            if (this.map) {
                this.map.checkResize()
            }
        },
        getScale() {
            const w = this.$refs.screen.offsetWidth / this.width
            const h = this.$refs.screen.offsetHeight / this.height
            return w < h ? w : h
        },
        setScale() {
            this.style.transform =
				'scale(' + this.getScale() + ') translate(-50%, -50%)'
        }
    }
}
</script>
<style lang='scss' scoped>
@import './index.scss';
// 天地图背景层：整屏铺满，位于头部下方、两侧面板下方
.screen-tianditu {
    position: absolute;
    top: $screen-header-height;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1;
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
</style>
