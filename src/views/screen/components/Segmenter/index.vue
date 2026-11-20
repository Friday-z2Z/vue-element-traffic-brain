<template>
    <div
        class="el-segmenter-wrapper screen-segmenter"
        :class="[{ 'is-block': block }, { 'is-screen': variant === 'screen' }, { 'is-flat': variant === 'flat' }]"
        :style="segStyle"
    >
        <div
            ref="segmenter"
            class="el-segmenter"
            :class="[
                `el-segmenter--${size}`,
                `el-segmenter--${direction}`,
                disabled ? 'is-disabled' : '',
                block ? 'is-block' : ''
            ]"
            :style="segmenterStyle"
        >
            <!-- 滑块背景 -->
            <div
                class="el-segmenter__slider"
                :style="sliderStyle"
            />

            <!-- 选项列表：支持文字、数字徽标、分组竖线 -->
            <div
                v-for="(item, index) in computedOptions"
                :key="getItemKey(item, index)"
                :ref="'item-' + index"
                class="el-segmenter__item"
                :class="[
                    isItemActive(index) ? 'is-active' : '',
                    getItemDisabled(item) ? 'is-disabled' : '',
                    getItemDivider(item) ? 'has-divider' : ''
                ]"
                :title="getItemLabel(item)"
                @click="handleItemClick(index, item)"
            >
                <template v-if="hasIcon(item)">
                    <slot name="icon" :item="item" :index="index" :active="isItemActive(index)">
                        <i v-if="getItemIcon(item)" :class="getItemIcon(item)" />
                    </slot>
                </template>
                <span class="el-segmenter__item-label">{{ getItemLabel(item) }}</span>
                <span v-if="hasCount(item)" class="el-segmenter__item-count">{{ getItemCount(item) }}</span>
            </div>
        </div>
    </div>
</template>

<script>
/**
 * 大屏分段器（由 src/components/Segmenter 复制扩展，原有 API 全部保留）
 *
 * 新增能力
 *   variant="screen"（默认）大屏胶囊皮肤；"classic" 为原 Element Plus 风格
 *   options 项可带 count（数字徽标）、divider（该项后显示分组竖线）
 *   字段名可通过 optionConfig 的 count / divider 映射
 * 原有能力
 *   block 传入后横向撑满父容器、各项等宽平分（大屏皮肤下同样生效）
 *
 * 用法示例
 *   纯文字：['饼状图', '柱状图']
 *   带数字：[{ label: '全部项目', value: 'all', count: 39 },
 *           { label: '续建', value: 'xj', count: 27, divider: true }]
 */
export default {
    name: 'ScreenSegmenter',

    props: {
    // 使用 v-model 绑定的值
        value: {
            type: [Number, String, Object],
            default: 0
        },

        // 新版 Vue 2.6+ 的 v-model 语法
        modelValue: {
            type: [Number, String, Object],
            default: undefined
        },

        // 分段选项
        options: {
            type: Array,
            required: true,
            default: () => []
        },

        // 选项配置字段映射
        optionConfig: {
            type: Object,
            default: () => ({
                label: 'label',
                value: 'value',
                icon: 'icon',
                disabled: 'disabled',
                count: 'count',
                divider: 'divider'
            })
        },

        // 是否禁用整个分段器
        disabled: {
            type: Boolean,
            default: false
        },

        // 尺寸
        size: {
            type: String,
            default: 'default',
            validator(value) {
                return ['large', 'default', 'small'].includes(value)
            }
        },

        // 方向：水平/垂直
        direction: {
            type: String,
            default: 'horizontal',
            validator(value) {
                return ['horizontal', 'vertical'].includes(value)
            }
        },

        // 是否自适应撑满父元素宽度（水平方向）
        block: {
            type: Boolean,
            default: false
        },

        // 滑块动画持续时间（毫秒）
        sliderDuration: {
            type: Number,
            default: 300
        },

        // 外观：screen 为大屏胶囊皮肤，classic 为原 Element Plus 风格，
        // flat 为扁平卡片分段器（浅底容器 + 未选中透明 + 选中纯蓝块），样式可经下方 props 覆盖
        variant: {
            type: String,
            default: 'screen',
            validator(value) {
                return ['screen', 'classic', 'flat'].includes(value)
            }
        },

        // —— flat 皮肤可配样式（写入 CSS 变量，不影响 screen/classic 默认外观）——
        // 容器背景 / 内边距 / 圆角 / 边框
        trackBg: { type: String, default: '' },
        trackPadding: { type: String, default: '' },
        trackRadius: { type: String, default: '' },
        trackBorder: { type: String, default: '' },
        trackShadow: { type: String, default: '' },
        // 选项圆角
        itemRadius: { type: String, default: '' },
        // 未选中文字色 / 背景
        inactiveColor: { type: String, default: '' },
        inactiveBackground: { type: String, default: '' },
        // 选中文字色 / 背景（可传 linear-gradient(...)）
        activeColor: { type: String, default: '' },
        activeBackground: { type: String, default: '' }
    },

    emits: ['input', 'update:modelValue', 'change'],

    data() {
        return {
            sliderStyle: {
                [this.direction === 'horizontal' ? 'width' : 'height']: '0px',
                [this.direction === 'horizontal' ? 'transform' : 'transform']:
          this.direction === 'horizontal' ? 'translateX(0px)' : 'translateY(0px)',
                transition: `all ${this.sliderDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
                opacity: '0'
            },
            observer: null
        }
    },

    computed: {
    // 实际使用的值（兼容新旧语法）
        actualValue: {
            get() {
                return this.modelValue !== undefined ? this.modelValue : this.value
            },
            set(val) {
                // 同时触发新旧两种事件以保持兼容
                this.$emit('update:modelValue', val)
                this.$emit('input', val)
            }
        },

        // 处理后的选项列表
        computedOptions() {
            return this.options.map((item, index) => {
                if (typeof item === 'string' || typeof item === 'number') {
                    // 简单类型转换为对象
                    return {
                        [this.optionConfig.label]: String(item),
                        [this.optionConfig.value]: item,
                        [this.optionConfig.icon]: '',
                        [this.optionConfig.disabled]: false
                    }
                }
                return item
            })
        },

        // 当前选中项的索引
        activeIndex() {
            const index = this.computedOptions.findIndex((item, idx) => {
                const itemValue = this.getItemValue(item)
                const value = itemValue !== undefined ? itemValue : idx
                return value === this.actualValue
            })

            return index !== -1 ? index : -1
        },

        // 分段器容器样式
        segmenterStyle() {
            if (this.block && this.direction === 'horizontal') {
                return {
                    width: '100%'
                }
            }
            return {}
        },

        // flat 皮肤样式：把可配 props 注入为 CSS 变量，供 scoped SCSS 引用
        segStyle() {
            const s = {}
            if (this.trackBg) s['--seg-track-bg'] = this.trackBg
            if (this.trackPadding) s['--seg-track-padding'] = this.trackPadding
            if (this.trackRadius) s['--seg-track-radius'] = this.trackRadius
            if (this.trackBorder) s['--seg-track-border'] = this.trackBorder
            if (this.trackShadow) s['--seg-track-shadow'] = this.trackShadow
            if (this.itemRadius) s['--seg-item-radius'] = this.itemRadius
            if (this.inactiveColor) s['--seg-inactive-color'] = this.inactiveColor
            if (this.inactiveBackground) s['--seg-inactive-bg'] = this.inactiveBackground
            if (this.activeColor) s['--seg-active-color'] = this.activeColor
            if (this.activeBackground) s['--seg-active-bg'] = this.activeBackground
            return s
        }
    },

    watch: {
        activeIndex: {
            handler(newIndex) {
                if (newIndex !== -1) {
                    this.$nextTick(() => {
                        this.updateSliderPosition()
                    })
                } else {
                    // 无选中项时隐藏滑块
                    this.sliderStyle.opacity = '0'
                }
            },
            immediate: true
        },

        options: {
            handler() {
                this.$nextTick(() => {
                    if (this.activeIndex !== -1) {
                        this.updateSliderPosition()
                    }
                })
            },
            deep: true
        },

        size() {
            this.$nextTick(() => {
                if (this.activeIndex !== -1) {
                    this.updateSliderPosition()
                }
            })
        },

        direction() {
            this.$nextTick(() => {
                if (this.activeIndex !== -1) {
                    this.updateSliderPosition()
                }

                // 重置滑块样式
                this.sliderStyle = {
                    ...this.sliderStyle,
                    [this.direction === 'horizontal' ? 'width' : 'height']: '0px',
                    [this.direction === 'horizontal' ? 'transform' : 'transform']:
            this.direction === 'horizontal' ? 'translateX(0px)' : 'translateY(0px)'
                }
            })
        },

        block() {
            this.$nextTick(() => {
                if (this.activeIndex !== -1) {
                    this.updateSliderPosition()
                }
            })
        }
    },

    mounted() {
        this.initResizeObserver()
        this.$nextTick(() => {
            if (this.activeIndex !== -1) {
                this.updateSliderPosition()
            }
        })

        // 窗口大小变化时更新滑块位置
        window.addEventListener('resize', this.handleResize)
    },

    beforeDestroy() {
        window.removeEventListener('resize', this.handleResize)
        if (this.observer) {
            this.observer.disconnect()
        }
    },

    methods: {
    // 初始化 ResizeObserver 监听元素大小变化
        initResizeObserver() {
            if (window.ResizeObserver) {
                this.observer = new ResizeObserver(() => {
                    if (this.activeIndex !== -1) {
                        this.updateSliderPosition()
                    }
                })

                // 监听分段器容器
                if (this.$refs.segmenter) {
                    this.observer.observe(this.$refs.segmenter)
                }

                // 监听所有选项
                this.$nextTick(() => {
                    this.computedOptions.forEach((_, index) => {
                        const itemRef = this.$refs[`item-${index}`]
                        if (itemRef && itemRef[0]) {
                            this.observer.observe(itemRef[0])
                        }
                    })
                })
            }
        },

        // 处理窗口大小变化
        handleResize() {
            if (this.activeIndex !== -1) {
                this.updateSliderPosition()
            }
        },

        // 更新滑块位置和大小；可显式传入目标索引，
        // 避免点击时 v-model 回传前的 computed 仍是旧值导致滑块没跟上
        updateSliderPosition(index) {
            const activeIndex = index === undefined ? this.activeIndex : index
            if (activeIndex === -1) {
                this.sliderStyle = {
                    ...this.sliderStyle,
                    [this.direction === 'horizontal' ? 'width' : 'height']: '0px',
                    [this.direction === 'horizontal' ? 'transform' : 'transform']:
            this.direction === 'horizontal' ? 'translateX(0px)' : 'translateY(0px)',
                    opacity: '0'
                }
                return
            }

            // 等待 DOM 更新
            this.$nextTick(() => {
                const segmenterElement = this.$refs.segmenter
                if (!segmenterElement) return

                // 直接按 DOM 顺序取选项，避免 v-for 下 $refs 数组的时序差异
                const items = segmenterElement.querySelectorAll('.el-segmenter__item')
                const itemElement = items[activeIndex]
                if (!itemElement) return

                // 大屏用 transform: scale() 缩放整个页面，getBoundingClientRect 返回的是
                // 缩放后的视觉坐标，写回 CSS px 还会再被缩放一次，滑块必然错位。
                // offsetLeft/offsetWidth 是布局坐标（offsetParent 为 .el-segmenter），
                // 不受 transform 影响，缩放前后数值一致，视觉上始终对齐。
                if (this.direction === 'horizontal') {
                    this.sliderStyle = {
                        width: `${itemElement.offsetWidth}px`,
                        transform: `translateX(${itemElement.offsetLeft}px)`,
                        transition: `all ${this.sliderDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
                        opacity: '1',
                        height: 'calc(100% - 4px)' // 保持高度不变
                    }
                } else {
                    this.sliderStyle = {
                        height: `${itemElement.offsetHeight}px`,
                        transform: `translateY(${itemElement.offsetTop}px)`,
                        transition: `all ${this.sliderDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
                        opacity: '1',
                        width: 'calc(100% - 4px)' // 保持宽度不变
                    }
                }
            })
        },

        // 获取项的唯一标识
        getItemKey(item, index) {
            const value = this.getItemValue(item)
            return value !== undefined ? value : index
        },

        // 获取选项的标签
        getItemLabel(item) {
            if (typeof item === 'string' || typeof item === 'number') {
                return String(item)
            }
            return item[this.optionConfig.label] || ''
        },

        // 数字徽标：选项中的 count 字段，缺省时不渲染
        getItemCount(item) {
            if (!item || typeof item !== 'object') {
                return undefined
            }
            return item[this.optionConfig.count || 'count']
        },

        hasCount(item) {
            const value = this.getItemCount(item)
            return value !== null && value !== undefined && value !== ''
        },

        // 是否在该选项后显示分组竖线
        getItemDivider(item) {
            if (!item || typeof item !== 'object') {
                return false
            }
            return !!item[this.optionConfig.divider || 'divider']
        },

        // 获取选项的值
        getItemValue(item) {
            if (typeof item === 'string' || typeof item === 'number') {
                return item
            }
            return item[this.optionConfig.value]
        },

        // 获取选项的图标
        getItemIcon(item) {
            if (typeof item === 'string' || typeof item === 'number') {
                return ''
            }
            return item[this.optionConfig.icon] || ''
        },

        // 判断是否有图标
        hasIcon(item) {
            return !!(this.getItemIcon(item) || this.$slots.icon)
        },

        // 判断选项是否禁用
        getItemDisabled(item) {
            if (typeof item === 'string' || typeof item === 'number') {
                return false
            }
            return !!item[this.optionConfig.disabled]
        },

        // 判断项是否激活
        isItemActive(index) {
            const item = this.computedOptions[index]
            const itemValue = this.getItemValue(item)
            const value = itemValue !== undefined ? itemValue : index

            if (this.actualValue === null || this.actualValue === undefined) return false
            return value === this.actualValue
        },

        // 处理点击事件
        handleItemClick(index, item) {
            // 如果禁用则无法点击
            if (this.disabled || this.getItemDisabled(item)) return

            const itemValue = this.getItemValue(item)
            const value = itemValue !== undefined ? itemValue : index

            // 如果点击的是已选中的项，不做任何操作
            if (this.actualValue === value) {
                return
            }

            // 更新选中值
            this.actualValue = value

            // 触发 change 事件
            this.$emit('change', {
                value,
                item,
                index
            })

            // 更新滑块位置：显式传入被点击项索引，立即对准当前选项
            this.updateSliderPosition(index)
        },

        // 根据值查找项
        findItemByValue(value) {
            return this.computedOptions.find(item =>
                this.getItemValue(item) === value
            )
        },

        // 根据值查找索引
        findIndexByValue(value) {
            return this.computedOptions.findIndex(item =>
                this.getItemValue(item) === value
            )
        },

        // 手动设置选中值
        setValue(value) {
            this.actualValue = value
            this.updateSliderPosition()
        },

        // 获取当前选中项
        getActiveItem() {
            return this.findItemByValue(this.actualValue)
        },

        // 获取当前选中索引
        getActiveIndex() {
            return this.activeIndex
        }
    }
}
</script>

<style lang="scss" scoped>
    // 尺寸变量
    $el-font-size-small: 12px;

    $el-height-large: 40px;
    $el-height-default: 32px;
    $el-height-small: 24px;

    $el-padding-horizontal-large: 19px;
    $el-padding-horizontal-default: 15px;
    $el-padding-horizontal-small: 11px;

    .el-segmenter-wrapper {
        display: inline-block;
        position: relative;
        max-width: 100%;
        width: fit-content;

        &.is-block {
            display: block;
            width: 100%;
        }
    }

    .el-segmenter {
        position: relative;
        display: inline-flex;
        // 主题色使用 CSS 变量，随 html.light / html.dark 自动切换
        background-color: var(--el-fill-color-light);
        border-radius: $--border-radius-base;
        padding: 2px;
        box-sizing: border-box;
        transition: $--all-transition;
        max-width: 100%;

        // 块级显示
        &.is-block {
            display: flex;
            width: 100%;
        }

        // 水平方向
        &--horizontal {
            flex-direction: row;

            .el-segmenter__item {
                margin-right: 2px;

                &:last-child {
                    margin-right: 0;
                }
            }

            .el-segmenter__slider {
                top: 2px;
                left: 0;
                height: calc(100% - 4px);
                width: 0;
            }

            // block模式下自动等分
            &.is-block .el-segmenter__item {
                flex: 1 1 0;
                min-width: 0; // 允许内容收缩
            }
        }

        // 垂直方向
        &--vertical {
            flex-direction: column;
            height: auto;
            width: fit-content;
            max-height: 100%;

            &.is-block {
                height: 100%;
                width: auto;
            }

            .el-segmenter__item {
                margin-bottom: 2px;
                width: 100%; // 垂直方向占满宽度

                &:last-child {
                    margin-bottom: 0;
                }
            }

            .el-segmenter__slider {
                left: 2px;
                top: 0;
                width: calc(100% - 4px);
                height: 0;
            }
        }

        // 尺寸变体
        &--large {
            height: $el-height-large;

            .el-segmenter__item {
                padding: 0 $el-padding-horizontal-large;
                line-height: $el-height-large - 4px; // 减去padding
            }

            // 垂直方向特殊处理
            &.el-segmenter--vertical {
                height: auto;
                width: $el-height-large;

                .el-segmenter__item {
                    padding: $el-padding-horizontal-large 0;
                    width: 100%;
                    line-height: 1.2;
                }
            }
        }

        &--default {
            height: $el-height-default;

            .el-segmenter__item {
                padding: 0 $el-padding-horizontal-default;
                line-height: $el-height-default - 4px;
            }

            // 垂直方向特殊处理
            &.el-segmenter--vertical {
                height: auto;
                width: $el-height-default;

                .el-segmenter__item {
                    padding: $el-padding-horizontal-default 0;
                    width: 100%;
                    line-height: 1.2;
                }
            }
        }

        &--small {
            height: $el-height-small;

            .el-segmenter__item {
                padding: 0 $el-padding-horizontal-small;
                font-size: $el-font-size-small;
                line-height: $el-height-small - 4px;
            }

            // 垂直方向特殊处理
            &.el-segmenter--vertical {
                height: auto;
                width: $el-height-small;

                .el-segmenter__item {
                    padding: $el-padding-horizontal-small 0;
                    width: 100%;
                    line-height: 1.2;
                }
            }
        }

        // 滑块样式
        &__slider {
            position: absolute;
            background: $--color-primary;
            border-radius: calc(#{$--border-radius-base} - 1px);
            pointer-events: none;
            z-index: 1;
            transition: $--all-transition;
            backdrop-filter: blur(2px);
        }

        // 选项样式
        &__item {
            position: relative;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: calc(#{$--border-radius-base} - 1px);
            cursor: pointer;
            transition: $--all-transition;
            gap: 4px;
            z-index: 2;
            background-color: transparent;
            border: none;
            outline: none;
            font-weight: 400;
            overflow: hidden; // 隐藏超出内容
            color: var(--el-text-color-regular);

            // 文字超出隐藏
            .el-segmenter__item-label {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                display: block;
                max-width: 100%;
            }

            &:not(.is-disabled):not(.is-active):hover {
                background-color: var(--el-fill-color-dark);
            }

            &.is-active {
                color: $--color-white;
                font-weight: 500;

                // 激活状态下的微光效果
                &::after {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    border-radius: inherit;
                    pointer-events: none;
                }
            }

            &.is-disabled {
                color: var(--el-text-color-placeholder);
                cursor: not-allowed;
                background-color: var(--el-fill-color);

                &:hover {
                    color: var(--el-text-color-placeholder);
                    background-color: var(--el-fill-color);
                }
            }
        }

        // 禁用状态
        &.is-disabled {
            cursor: not-allowed;
            opacity: 0.7;
            background-color: var(--el-fill-color-light);

            .el-segmenter__item {
                cursor: not-allowed;

                &:hover {
                    color: var(--el-text-color-regular);
                    background-color: transparent;
                }

                &.is-active {
                    color: rgba($--color-primary, 0.6);

                    &::after {
                        box-shadow: inset 0 1px 2px rgba($--color-primary, 0.1);
                    }
                }
            }

            .el-segmenter__slider {
                opacity: 0.6;
                background: var(--el-bg-color-overlay-opacity);
            }
        }
    }

    // 确保标签和图标在涟漪效果上方
    .el-segmenter__item-label,
    .el-segmenter__item i {
        position: relative;
        z-index: 1;
    }

    // 图标样式
    .el-segmenter__item i {
        font-size: 1.1em;
        transition: $--md-fade-transition;
        flex-shrink: 0; // 防止图标被压缩
    }

    .el-segmenter__item:not(.is-disabled):hover i {
        transform: scale(1.1);
    }

    .el-segmenter__item.is-active i {
        color: $--color-primary;
    }

    // 大屏皮肤：胶囊浮在透明底上，选中项为蓝色渐变滑块，数字为大号加粗徽标
    // 用 .is-screen 限定，variant="classic" 时保持原 Element Plus 外观
    .screen-segmenter.is-screen {
        .el-segmenter {
            height: 40px;
            padding: 4px 0;
            gap: 6px;
            background-color: transparent;
            border-radius: 7px;
            box-shadow: none;

            // block 属性：撑满父容器
            &.is-block {
                width: 100%;
            }
        }

        // block 属性：各项等宽平分，滑块仍按实际 item 位置计算
        .el-segmenter--horizontal.is-block .el-segmenter__item {
            flex: 1 1 0;
            min-width: 0;
        }

        .el-segmenter--horizontal .el-segmenter__item {
            margin-right: 0;
        }

        // 选项胶囊：默认 / 选中两套样式由设计给定，选中态由选项自身呈现
        .el-segmenter__item {
            box-sizing: border-box;
            line-height: 30px;
            padding: 0 5px;
            color: #3a4a6b;
            font-size: 14px;
            font-weight: 400;
            background: linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.55) 100%);
            box-shadow: inset 0 1px 0 0 #fff, 0 1px 2px 0 rgba(40, 80, 150, 0.07);
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.92);

            &:not(.is-disabled):not(.is-active):hover {
                filter: brightness(1.06);
            }

            &.is-active {
                color: #fff;
                background: linear-gradient(180deg, #6a9dff 0%, #2d87ff 100%);
                box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.45),
                    0 8px 16px -8px rgba(45, 135, 255, 0.72),
                    0 2px 0 0 #2d87ff;
                border-radius: 7px;
                border: 1px solid rgba(255, 255, 255, 0.5);
            }
        }

        // 选中态已由选项自身渲染；默认项是半透明白，会透出下方滑块，故隐藏滑块。
        // 定位逻辑仍保留，以后要切回滑块风格只需恢复这里的 opacity 与背景
        .el-segmenter__slider {
            opacity: 0 !important;
        }

        .el-segmenter__item-count {
            font-weight: 500;
            line-height: 1;
            color: inherit;
            flex-shrink: 0;
        }

        // 分组竖线用伪元素画在胶囊右侧间隙中，避免额外的 v-for 兄弟节点
        .el-segmenter__item.has-divider {
            overflow: visible;

            &::before {
                content: '';
                position: absolute;
                right: -4px;
                top: 15%;
                bottom: 15%;
                width: 1px;
                background: linear-gradient(to bottom, transparent, rgba(120, 160, 230, 0.55), transparent);
            }
        }
    }

    // 扁平卡片分段器：浅底容器 + 未选中透明 + 选中纯蓝块；
    // 外观经 CSS 变量暴露，未传 props 时使用下方默认值（即区域占比标题栏样式）
    .screen-segmenter.is-flat {
        .el-segmenter {
            height: 28px;
            padding: var(--seg-track-padding, 3px 5px);
            gap: 2px;
            background-color: var(--seg-track-bg, #eef4ff);
            border: var(--seg-track-border, none);
            border-radius: var(--seg-track-radius, 8px);
            box-shadow: var(--seg-track-shadow, none);

            &.is-block {
                width: 100%;
            }
        }

        .el-segmenter--horizontal .el-segmenter__item {
            margin-right: 0;
        }

        .el-segmenter--horizontal.is-block .el-segmenter__item {
            flex: 1 1 0;
            min-width: 0;
        }

        .el-segmenter__item {
            box-sizing: border-box;
            line-height: 22px;
            padding: 0 5px;
            color: var(--seg-inactive-color, #5b6b8c);
            font-size: 12px;
            font-weight: 400;
            background: var(--seg-inactive-bg, transparent);
            border: none;
            border-radius: var(--seg-item-radius, 4px);
            box-shadow: none;

            &:not(.is-disabled):not(.is-active):hover {
                background: rgba(61, 125, 246, 0.08);
            }

            &.is-active {
                color: var(--seg-active-color, #fff);
                background: var(--seg-active-bg, linear-gradient(180deg, #5596ff 0%, #3d7df6 100%));
                box-shadow: 0 2px 6px -2px rgba(61, 125, 246, 0.65);
                border-radius: var(--seg-item-radius, 4px);
            }
        }

        // 选中态由选项自身呈现，隐藏滑块
        .el-segmenter__slider {
            opacity: 0 !important;
        }
    }
</style>
