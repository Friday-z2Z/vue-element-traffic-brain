<template>
    <transition name="screen-dialog">
        <div v-if="visible" class="screen-dialog" @click.self="handleMaskClick">
            <div class="screen-dialog__card" :style="cardStyle" role="dialog" aria-modal="true">
                <div class="screen-dialog__frame">
                    <div class="screen-dialog__box">
                        <div class="screen-dialog__header">
                            <div class="screen-dialog__icon">
                                <slot name="icon">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <path d="M12 3 3 8l9 5 9-5-9-5Z" fill="currentColor" opacity="0.95" />
                                        <path d="M3 12.2l9 5 9-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.75" />
                                        <path d="M3 16.2l9 5 9-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.5" />
                                    </svg>
                                </slot>
                            </div>
                            <div class="screen-dialog__titles">
                                <div class="screen-dialog__title">
                                    <slot name="title">{{ title }}</slot>
                                </div>
                                <div v-if="hasSlot('subtitle') || subtitle" class="screen-dialog__subtitle">
                                    <slot name="subtitle">{{ subtitle }}</slot>
                                </div>
                            </div>
                            <div v-if="hasSlot('header-extra')" class="screen-dialog__extra">
                                <slot name="header-extra" />
                            </div>
                            <button v-if="showClose" type="button" class="screen-dialog__close" aria-label="关闭" @click="close">
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                                </svg>
                            </button>
                        </div>

                        <div class="screen-dialog__body">
                            <slot />
                        </div>

                        <div v-if="hasSlot('footer')" class="screen-dialog__footer">
                            <slot name="footer" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script>
/**
 * 大屏通用弹窗（设计稿：浅蓝渐变圆角卡片 + 左侧蓝色图标 + 标题/副标题 + 右上关闭）。
 *
 * 说明：设计坐标下使用，弹窗用 position:fixed 相对 .ScreenAdapter(1920×1080 缩放画布)
 * 铺满并随大屏整体缩放；显式 pointer-events:auto 以抵消 .map-pass 继承的 none。
 *
 * props
 *   visible(v-model) 是否显示
 *   title            标题文字（也可用 title 插槽完全自定义）
 *   subtitle         副标题（也可用 subtitle 插槽）
 *   width            卡片宽度，数字自动补 px，默认 940
 *   showClose        是否显示右上关闭按钮，默认 true
 *   maskClosable     点击遮罩是否关闭，默认 true
 *   closeOnEsc       是否支持 Esc 关闭，默认 true
 *
 * slots
 *   icon / title / subtitle  头部各区域自定义
 *   header-extra             头部右侧扩展区（位于关闭按钮左侧，如返回上级按钮）
 *   default                  正文内容
 *   footer                   底部说明栏（不传则不渲染）
 *
 * events
 *   update:visible(v)  v-model 同步
 *   close              关闭时触发
 */
const toSize = (value) => (typeof value === 'number' ? `${value}px` : value)

export default {
    name: 'ScreenDialog',
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        title: {
            type: String,
            default: ''
        },
        subtitle: {
            type: String,
            default: ''
        },
        width: {
            type: [String, Number],
            default: 940
        },
        showClose: {
            type: Boolean,
            default: true
        },
        maskClosable: {
            type: Boolean,
            default: true
        },
        closeOnEsc: {
            type: Boolean,
            default: true
        }
    },
    computed: {
        cardStyle() {
            return { width: toSize(this.width) }
        }
    },
    watch: {
        visible(val) {
            if (val) {
                document.addEventListener('keydown', this.onKeydown)
            } else {
                document.removeEventListener('keydown', this.onKeydown)
            }
        }
    },
    mounted() {
        if (this.visible) document.addEventListener('keydown', this.onKeydown)
    },
    beforeDestroy() {
        document.removeEventListener('keydown', this.onKeydown)
    },
    methods: {
        // Vue 2.6 中 <template #xxx> 只注册到 $scopedSlots，普通 slot 只在 $slots
        hasSlot(name) {
            return Boolean(this.$slots[name] || this.$scopedSlots[name])
        },
        close() {
            this.$emit('update:visible', false)
            this.$emit('close')
        },
        handleMaskClick() {
            if (this.maskClosable) this.close()
        },
        onKeydown(e) {
            if (this.closeOnEsc && e.key === 'Escape') this.close()
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
