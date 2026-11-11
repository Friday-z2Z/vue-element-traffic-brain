<template>
    <div ref="screen" class="screen-layout-container" :class="$route.name === '-screen-pages-manage-index' ? 'pointer-events-none': 'screen-layout-container_bg'">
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
            hasBackground: true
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
        setTimeout(() => {
            this.setScale()
            const resizeHandler = debounce(this.setScale, 500)
            this.$Erd.listenTo(this.$refs['screen'], () => {
                resizeHandler()
            })
        }, 500)
        this.$store.dispatch('settings/changeSetting', {
            key: 'themeMode',
            value: 'dark'
        })
    },
    methods: {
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
.ScreenAdapter {
    height: 100%;
    transform-origin: 0 0;
    position: absolute;
    left: 50%;
    top: 50%;
    transition: 0.3s;
    overflow: hidden;
}
</style>
<style lang="scss">
@import '../common.scss';
</style>
