<template>
    <div class="el-segmenter-wrapper" :class="{ 'is-block': block }">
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

            <!-- 选项列表 -->
            <div
                v-for="(item, index) in computedOptions"
                :key="getItemKey(item, index)"
                :ref="'item-' + index"
                class="el-segmenter__item"
                :class="[
                    isItemActive(index) ? 'is-active' : '',
                    getItemDisabled(item) ? 'is-disabled' : '',
                    isItemChanged(index) ? 'is-changed' : ''
                ]"
                :title="getItemLabel(item)"
                @click="handleItemClick(index, item)"
            >
                <template v-if="hasIcon(item)">
                    <slot name="icon" :item="item" :index="index" :active="isItemActive(index)">
                        <template v-if="getItemIcon(item)">
                            <i v-if="getItemIcon(item).includes('el-icon')" :class="getItemIcon(item)" />
                            <svg-icon v-else :icon-class="getItemIcon(item)" />
                        </template>
                    </slot>
                </template>
                <span v-if="getItemLabel(item)" class="el-segmenter__item-label">{{ getItemLabel(item) }}</span>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'ElSegmenter',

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
                disabled: 'disabled'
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
                return ['large', 'default', 'small', 'mini'].includes(value)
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

        // 变更项对应的值集合（与 optionConfig.value 字段匹配），命中的选项 label 标黄加粗
        changedValues: {
            type: Array,
            default: () => []
        }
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

        // 更新滑块位置和大小
        // updateSliderPosition() {
        //     const activeIndex = this.activeIndex
        //     if (activeIndex === -1) {
        //         this.sliderStyle = {
        //             ...this.sliderStyle,
        //             [this.direction === 'horizontal' ? 'width' : 'height']: '0px',
        //             [this.direction === 'horizontal' ? 'transform' : 'transform']:
        //     this.direction === 'horizontal' ? 'translateX(0px)' : 'translateY(0px)',
        //             opacity: '0'
        //         }
        //         return
        //     }

        //     // 等待 DOM 更新
        //     this.$nextTick(() => {
        //         const activeItem = this.$refs[`item-${activeIndex}`]
        //         if (!activeItem || !activeItem[0]) return

        //         const itemElement = activeItem[0]
        //         const itemRect = itemElement.getBoundingClientRect()

        //         const segmenterElement = this.$refs.segmenter
        //         if (!segmenterElement) return

        //         const segmenterRect = segmenterElement.getBoundingClientRect()

        //         if (this.direction === 'horizontal') {
        //             // 水平方向：计算左侧偏移和宽度
        //             const left = itemRect.left - segmenterRect.left

        //             this.sliderStyle = {
        //                 width: `${itemRect.width}px`,
        //                 transform: `translateX(${left}px)`,
        //                 transition: `all ${this.sliderDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
        //                 opacity: '1',
        //                 height: 'calc(100% - 4px)' // 保持高度不变
        //             }
        //         } else {
        //             // 垂直方向：计算顶部偏移和高度
        //             const top = itemRect.top - segmenterRect.top

        //             this.sliderStyle = {
        //                 height: `${itemRect.height}px`,
        //                 transform: `translateY(${top}px)`,
        //                 transition: `all ${this.sliderDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
        //                 opacity: '1',
        //                 width: 'calc(100% - 4px)' // 保持宽度不变
        //             }
        //         }
        //     })
        // },

        updateSliderPosition() {
            const activeIndex = this.activeIndex
            if (activeIndex === -1) {
                this.sliderStyle = {
                    ...this.sliderStyle,
                    [this.direction === 'horizontal' ? 'width' : 'height']: '0px',
                    transform: this.direction === 'horizontal' ? 'translateX(0px)' : 'translateY(0px)',
                    opacity: '0'
                }
                return
            }

            this.$nextTick(() => {
                const activeItem = this.$refs[`item-${activeIndex}`]
                if (!activeItem || !activeItem[0]) return

                const itemElement = activeItem[0]
                const segmenterElement = this.$refs.segmenter
                if (!segmenterElement) return

                // 关键修复：使用 offsetLeft/offsetWidth 整数取值，替代 getBoundingClientRect 小数
                if (this.direction === 'horizontal') {
                    const left = itemElement.offsetLeft
                    const width = itemElement.offsetWidth

                    this.sliderStyle = {
                        width: `${width}px`,
                        transform: `translateX(${left}px)`,
                        transition: `all ${this.sliderDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
                        opacity: '1',
                        height: 'calc(100% - 4px)'
                    }
                } else {
                    const top = itemElement.offsetTop
                    const height = itemElement.offsetHeight

                    this.sliderStyle = {
                        height: `${height}px`,
                        transform: `translateY(${top}px)`,
                        transition: `all ${this.sliderDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
                        opacity: '1',
                        width: 'calc(100% - 4px)'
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

        // 判断项是否为变更项（命中 changedValues）
        isItemChanged(index) {
            const item = this.computedOptions[index]
            const itemValue = this.getItemValue(item)
            const value = itemValue !== undefined ? itemValue : index
            return this.changedValues.includes(value)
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

            // 更新滑块位置
            this.updateSliderPosition()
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
    $el-height-default: 36px;
    $el-height-small: 32px;
    $el-height-mini: 28px;

    $el-padding-horizontal-large: 19px;
    $el-padding-horizontal-default: 15px;
    $el-padding-horizontal-small: 11px;
    $el-padding-horizontal-mini: 7px;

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
        background-color: $--background-color-base;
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

        &--mini {
            height: $el-height-mini;

            .el-segmenter__item {
                padding: 0 $el-padding-horizontal-mini;
                font-size: $el-font-size-small;
                line-height: $el-height-mini - 4px;
            }

            // 垂直方向特殊处理
            &.el-segmenter--vertical {
                height: auto;
                width: $el-height-mini;

                .el-segmenter__item {
                    padding: $el-padding-horizontal-mini 0;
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
            color: $--color-text-regular;
            border-radius: calc(#{$--border-radius-base} - 1px);
            cursor: pointer;
            transition: $--all-transition;
            gap: 6px;
            z-index: 2;
            background-color: transparent;
            border: none;
            outline: none;
            font-weight: 400;
            overflow: hidden; // 隐藏超出内容

            // 文字超出隐藏
            .el-segmenter__item-label {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                display: block;
                max-width: 100%;
            }

            &:not(.is-disabled):not(.is-active):hover {
                background-color: $--background-color-hover;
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

            // 变更项：标黄加粗（无论是否选中，均显示黄色加粗）
            &.is-changed {
                font-weight: 700;
                color: $--color-warning;
            }

            &.is-disabled {
                color: $--color-text-placeholder;
                cursor: not-allowed;
                background-color: rgba($--background-color-base, 0.5);

                &:hover {
                    color: $--color-text-placeholder;
                    background-color: rgba($--background-color-base, 0.5);
                }
            }
        }

        // 禁用状态
        &.is-disabled {
            cursor: not-allowed;
            opacity: 0.7;
            background-color: rgba($--background-color-base, 0.7);

            .el-segmenter__item {
                cursor: not-allowed;

                &:hover {
                    color: $--color-text-regular;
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
                background: rgba($--color-white, 0.8);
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
</style>
