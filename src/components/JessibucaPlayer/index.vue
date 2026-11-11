<template>
    <div
        ref="container"
        class="jessibuca-player"
        :class="{ 'is-stretch': stretch }"
    />
</template>

<script>
// Jessibuca 静态资源根路径
// 部署位置：public/jessibuca/，构建后由 Vue CLI 自动拷贝到 dist/jessibuca/
// 必备文件：jessibuca.js / decoder.js / decoder.wasm（Jessibuca v2 版本）
const JESSIBUCA_BASE = '/jessibuca/'

// 静态脚本加载状态：跨实例共享，避免重复注入 <script>
let scriptPromise = null

// 视为网络类错误的关键词（与 LivePlayer 的 'NetworkError' 兼容）
const NETWORK_ERROR_KEYWORDS = [
    'network',
    'fetch',
    'connect',
    'websocket',
    'http',
    'timeout',
    'abort',
    'lazy'
]

export default {
    name: 'JessibucaPlayer',
    props: {
        // 播放地址：HTTP-FLV / WS-FLV / HLS / WS-RAW
        videoUrl: {
            type: String,
            default: ''
        },
        // 直播模式（仅作语义标记：true 时使用更小的 buffer 降低延迟）
        live: {
            type: Boolean,
            default: false
        },
        // 拉伸铺满（object-fit: fill）；false 时为 contain
        stretch: {
            type: Boolean,
            default: false
        },
        // 是否允许音频；false 时强制静音
        hasaudio: {
            type: Boolean,
            default: true
        },
        // 自动播放（首次进入即拉流）
        autoplay: {
            type: Boolean,
            default: true
        },
        // 是否显示控制条（兼容 LivePlayer 同名属性）
        controls: {
            type: Boolean,
            default: false
        },
        // 双击全屏（兼容 LivePlayer 同名属性）
        dblclickFullscreen: {
            type: Boolean,
            default: true
        },
        // 视频缓冲时长（秒），直播建议 0.2
        videoBuffer: {
            type: Number,
            default: 0.2
        },
        // 加载提示文字
        loadingText: {
            type: String,
            default: '加载中...'
        },
        // 心跳超时（秒），超过未收到数据触发 timeout
        heartTimeout: {
            type: Number,
            default: 10
        },
        // 拉流超时（秒）
        timeout: {
            type: Number,
            default: 10
        }
    },
    data() {
        return {
            // jessibuca 实例
            player: null,
            // 静态库是否已就绪
            ready: false,
            // 已绑定的回调引用，便于 destroy 时解绑
            handlers: {}
        }
    },
    watch: {
        videoUrl: {
            immediate: true,
            handler(val) {
                if (!val) {
                    this.destroy()
                    return
                }
                // 首次触发时库可能还没加载完，挂到 mounted 兜底；后续变化直接播放
                if (this.ready) {
                    this.play(val)
                }
            }
        },
        hasaudio(val) {
            this.applyMute(!val)
        }
    },
    mounted() {
        this.loadJessibuca()
            .then(() => {
                this.ready = true
                // 兜底：watch immediate 触发时库未就绪，这里再调一次
                if (this.videoUrl) {
                    this.play(this.videoUrl)
                }
            })
            .catch(() => {
                // 静态库加载失败，按网络错误对外抛出
                this.$emit('error', 'NetworkError')
            })
    },
    beforeDestroy() {
        // 内存管理规范：必须销毁实例
        this.destroy()
    },
    methods: {
        // 加载 jessibuca.js（全应用只加载一次）
        loadJessibuca() {
            if (window.Jessibuca) return Promise.resolve()
            if (scriptPromise) return scriptPromise
            scriptPromise = new Promise((resolve, reject) => {
                const s = document.createElement('script')
                s.src = JESSIBUCA_BASE + 'jessibuca.js'
                s.async = true
                s.onload = () => resolve()
                s.onerror = () => {
                    // 加载失败时清掉缓存，下次可重试
                    scriptPromise = null
                    reject(new Error('jessibuca.js 加载失败'))
                }
                document.head.appendChild(s)
            })
            return scriptPromise
        },

        // 静音控制（兼容 v2/v3/v5：优先用 mute(true/false)，回退 cancelMute）
        applyMute(mute) {
            if (!this.player) return
            try {
                if (this.player.mute) {
                    // v3/v5: mute(true) 静音 / mute(false) 取消静音
                    // v2: mute() 无参静音（传 true 兼容）/ cancelMute() 取消
                    this.player.mute(mute === true)
                } else if (mute && this.player.cancelMute) {
                    // 兜底：理论上不会走到
                    this.player.cancelMute()
                }
            } catch (e) {
                // 防御性：mute/cancelMute 实现差异不影响后续逻辑
            }
        },

        // 拉流播放
        play(url = this.videoUrl) {
            if (!this.ready || !window.Jessibuca) {
                // eslint-disable-next-line no-console
                console.warn('[JessibucaPlayer] 库未就绪或不存在，无法播放')
                return
            }
            if (!url) {
                // eslint-disable-next-line no-console
                console.warn('[JessibucaPlayer] videoUrl 为空')
                return
            }
            this.destroy()
            const buffer = this.live
                ? Math.min(this.videoBuffer, 0.2)
                : this.videoBuffer
            // 根据 URL 协议推断 isFlv
            const isFlv = /\.flv/i.test(url) || /\/live\?/i.test(url)
            const options = {
                container: this.$refs.container,
                decoder: JESSIBUCA_BASE + 'decoder.js',
                videoBuffer: buffer,
                isResize: false,
                useWCS: false,
                useMSE: false,
                isFlv: isFlv,
                isFullSize: true,
                showBandwidth: false,
                showFPS: false,
                loadingText: this.loadingText,
                heartTimeout: this.heartTimeout,
                timeout: this.timeout,
                // 双击 canvas/video 进入/退出全屏（v5 配置项）
                supportDblclickFullscreen: this.dblclickFullscreen,
                // hasaudio=false 时强制静音
                isNotMute: this.hasaudio,
                operateBtns: {
                    fullscreen: this.dblclickFullscreen,
                    screenshot: true,
                    play: true,
                    audio: this.hasaudio
                }
            }
            // eslint-disable-next-line no-console
            try {
                this.player = new window.Jessibuca(options)
            } catch (e) {
                // eslint-disable-next-line no-console
                console.error('[JessibucaPlayer] Jessibuca 构造失败', e)
                this.$emit('error', 'NetworkError')
                return
            }
            this.bindEvents()
            // 静音控制
            if (!this.hasaudio) {
                this.applyMute(true)
            }
            // v3/v5: play() 返回 Promise；v2: 不返回。两种都兼容
            // eslint-disable-next-line no-console
            const ret = this.player.play(url)
            if (ret && typeof ret.then === 'function') {
                ret.then(() => {
                    // eslint-disable-next-line no-console
                }).catch((err) => {
                    // eslint-disable-next-line no-console
                    console.error('[JessibucaPlayer] play() 失败', err)
                    this.$emit('error', 'NetworkError')
                })
            }
        },

        // 绑定 Jessibuca 事件，对外统一为 LivePlayer 兼容的事件名
        bindEvents() {
            if (!this.player) return
            const wrap =
				(name, fn) =>
				    (...args) => {
				        // eslint-disable-next-line no-console
				        fn.apply(this, args)
				    }
            this.handlers.error = wrap('error', (err) => {
                // err 可能是字符串、Error 或 { code, msg }
                const code =
					typeof err === 'string'
					    ? err
					    : (err && (err.code || err.type || err.msg)) || 'error'
                const str = String(code).toLowerCase()
                const isNetwork = NETWORK_ERROR_KEYWORDS.some((k) =>
                    str.includes(k)
                )
                this.$emit('error', isNetwork ? 'NetworkError' : code)
            })
            this.handlers.timeout = wrap('timeout', () =>
                this.$emit('error', 'NetworkError')
            )
            this.handlers.loadFail = wrap('loadFail', () =>
                this.$emit('error', 'NetworkError')
            )
            this.handlers.loadingTimeout = wrap('loadingTimeout', () =>
                this.$emit('error', 'NetworkError')
            )
            this.handlers.delayTimeout = wrap('delayTimeout', () =>
                this.$emit('error', 'NetworkError')
            )
            this.handlers.fetchError = wrap('fetchError', () =>
                this.$emit('error', 'NetworkError')
            )
            this.handlers.websocketError = wrap('websocketError', () =>
                this.$emit('error', 'NetworkError')
            )
            this.handlers.decodeError = wrap('decodeError', (e) =>
                this.$emit('error', e)
            )
            this.handlers.play = wrap('play', () => this.$emit('play'))
            this.handlers.pause = wrap('pause', () => this.$emit('pause'))
            this.handlers.stop = wrap('stop', () => this.$emit('stop'))
            this.handlers.streamEnd = wrap('streamEnd', () =>
                this.$emit('ended')
            )
            this.handlers.streamTimeout = wrap('streamTimeout', () =>
                this.$emit('error', 'NetworkError')
            )
            this.handlers.load = wrap('load', () => {})
            this.handlers.loadSuccess = wrap('loadSuccess', () => {})
            this.handlers.videoInfo = wrap('videoInfo', () => {})
            this.handlers.audioInfo = wrap('audioInfo', () => {})
            Object.keys(this.handlers).forEach((ev) => {
                this.player.on(ev, this.handlers[ev])
            })
        },

        // 销毁实例并清理事件
        destroy() {
            if (!this.player) return
            try {
                Object.keys(this.handlers).forEach((ev) => {
                    this.player.off && this.player.off(ev, this.handlers[ev])
                })
            } catch (e) {
                // 解绑失败不影响 destroy 主流程
            }
            try {
                this.player.destroy && this.player.destroy()
            } catch (e) {
                // destroy 内部异常不影响后续逻辑
            }
            this.player = null
            this.handlers = {}
        },

        // 以下方法供父组件通过 ref 调用
        pause() {
            this.player && this.player.pause && this.player.pause()
        },
        mute() {
            this.applyMute(true)
        },
        cancelMute() {
            this.applyMute(false)
        },
        snapshot() {
            return (
                this.player && this.player.snapshot && this.player.snapshot()
            )
        }
    }
}
</script>

<style lang="scss" scoped>
.jessibuca-player {
	position: relative;
	width: 100%;
	height: 100%;
	min-height: fit-content;
	background: #000;
	overflow: hidden;
}
</style>
