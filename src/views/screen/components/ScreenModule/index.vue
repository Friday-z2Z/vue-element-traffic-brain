<template>
    <div
        class="screen-module"
        :class="{ 'is-fill': fill }"
        :style="{ '--module-gap': gap }"
    >
        <div v-if="!headless" class="screen-module__head">
            <div class="screen-module__head-left">
                <span class="screen-module__title">
                    <i v-if="!hideIcon" class="screen-module__diamond" />{{ title }}
                </span>
                <slot name="title-after" />
            </div>
            <div v-if="$slots.extra" class="screen-module__extra">
                <slot name="extra" />
            </div>
        </div>
        <div class="screen-module__body">
            <slot />
        </div>
    </div>
</template>

<script>
/**
 * 大屏内嵌小模块外壳：统一浅色底、菱形标题与标题栏右侧插槽。
 * gap 用 CSS 变量下发，fill 控制模块是否吃掉父容器剩余高度。
 */
export default {
    name: 'ScreenModule',
    props: {
        title: {
            type: String,
            default: ''
        },
        gap: {
            type: String,
            default: '10px'
        },
        fill: {
            type: Boolean,
            default: false
        },
        headless: {
            type: Boolean,
            default: false
        },
        hideIcon: {
            type: Boolean,
            default: false
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
