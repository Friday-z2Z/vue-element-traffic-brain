<template>
    <div
        :class="['screen-panel', `screen-panel--${mode}`, { 'is-fill': fill, 'is-auto': autoHeight }]"
        :style="panelStyle"
    >
        <div v-if="title || hasSlot('title') || hasSlot('extra')" class="screen-panel-header">
            <div class="screen-panel-title">
                <slot name="title">{{ title }}</slot>
            </div>
            <div v-if="hasSlot('extra')" class="screen-panel-extra">
                <slot name="extra" />
            </div>
        </div>

        <div v-if="tabs.length || note || hasSlot('toolbar') || hasSlot('toolbar-extra')" class="screen-panel-toolbar">
            <div class="screen-panel-toolbar-left">
                <slot name="toolbar">
                    <div v-if="tabs.length" class="screen-panel-tabs">
                        <div
                            v-for="tab in tabs"
                            :key="tab.key"
                            :class="['screen-panel-tab', { active: tab.key === value }]"
                            @click="selectTab(tab.key)"
                        >{{ tab.label }}</div>
                    </div>
                </slot>
            </div>
            <div class="screen-panel-toolbar-right">
                <slot name="toolbar-extra">{{ note }}</slot>
            </div>
        </div>

        <div class="screen-panel-body">
            <slot />
        </div>

        <div v-if="hasSlot('footer')" class="screen-panel-footer">
            <slot name="footer" />
        </div>
    </div>
</template>

<script>
/**
 * 大屏通用面板（设计稿：浅蓝圆角外框 + 斜切标题条 + 工具栏 + 内容区）
 *
 * props
 *   title        标题文字；也可用 title 插槽完全自定义
 *   width        宽度，数字自动补 px，默认 100%
 *   fill         是否 flex:1 撑满父容器高度
 *   tabs         工具栏左侧页签 [{ key, label }]，为空则不渲染页签
 *   value        当前页签 key，配合 v-model 使用
 *   note         工具栏右侧说明文字
 *   bodyPadding  内容区内边距，数字自动补 px
 *   accent       主题色，覆盖 --panel-accent（选中页签等）
 *   mode         头部模式：default 深蓝斜切白字 / sub 小标题切图深色字
 *
 * slots
 *   title / extra          标题条内容 / 标题栏右侧操作区（如日期选择器）
 *   toolbar / toolbar-extra 工具栏左右两侧，传入后覆盖内置 tabs / note
 *   default                内容区（图表、表格等）
 *   footer                 底部区
 *
 * events
 *   input(key)   v-model 更新当前页签
 *   change(key)  页签切换
 *
 * 标题背景固定为 456×44 切图（不拉伸），右侧装饰线随 panel 宽度延伸。
 * 主题定制：在面板元素或其父级设置 --panel-bg / --panel-border /
 * --panel-radius / --panel-text / --panel-title-size / --panel-title-height /
 * --panel-title-offset-top（距顶部间隔，默认 10px）/
 * --panel-title-offset-x（距左右边缘间隔，默认 12px）/ --panel-title-max-width
 * 即可覆盖默认值（无需穿透 scoped）；accent、bodyPadding 也可由 props 直接设置。
 *
 * 用法示例（对应设计稿）
 *   <ScreenPanel
 *     v-model="tab"
 *     title="开工完工趋势"
 *     :tabs="[{ key: 'start', label: '开工趋势' }, { key: 'done', label: '完工趋势' }]"
 *     note="柱：累计项目数（个）・线：累计完成率（%）"
 *     fill
 *   >
 *     <template #extra><YearPicker /></template>
 *     <EchartBarLine />
 *   </ScreenPanel>
 */
const toSize = (value) => typeof value === 'number' ? `${value}px` : value

export default {
    name: 'ScreenPanel',
    props: {
        title: {
            type: String,
            default: ''
        },
        width: {
            type: [String, Number],
            default: '100%'
        },
        fill: {
            type: Boolean,
            default: false
        },
        // fill 时面板在列中的 flex-grow 权重，默认 1；内容多的面板可调大
        grow: {
            type: Number,
            default: 1
        },
        // 按内容高度：不参与列高分配，面板高度由内容决定，不被 flex 压缩
        autoHeight: {
            type: Boolean,
            default: false
        },
        tabs: {
            type: Array,
            default: () => []
        },
        value: {
            type: String,
            default: ''
        },
        note: {
            type: String,
            default: ''
        },
        bodyPadding: {
            type: [String, Number],
            default: 12
        },
        accent: {
            type: String,
            default: ''
        },
        mode: {
            type: String,
            default: 'default'
        }
    },
    computed: {
        panelStyle() {
            const style = {
                width: toSize(this.width),
                '--panel-body-padding': toSize(this.bodyPadding)
            }
            if (this.fill && this.grow !== 1) {
                style['flex-grow'] = this.grow
            }
            if (this.accent) {
                style['--panel-accent'] = this.accent
            }
            return style
        }
    },
    methods: {
        // Vue 2.6 中 <template #xxx> 只注册到 $scopedSlots，普通 slot 只在 $slots
        hasSlot(name) {
            return Boolean(this.$slots[name] || this.$scopedSlots[name])
        },
        selectTab(key) {
            if (key !== this.value) {
                this.$emit('input', key)
                this.$emit('change', key)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
