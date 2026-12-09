<template>
    <div class="coding-floating">
        <strong class="coding-floating__code">{{ current.label }}</strong>
        <i class="coding-floating__divider" />
        <span>全市赋码分布</span>
        <i class="coding-floating__divider" />
        <span>当前范围</span>
        <strong class="coding-floating__area">全市</strong>
        <i class="coding-floating__divider" />
        <span>企业</span>
        <strong class="coding-floating__count">{{ current.count }}</strong>
    </div>
</template>

<script>
export default {
    name: 'CodingFloatingPanel',
    props: {
        // 当前码类名称（由父组件从接口 options 里取）
        label: {
            type: String,
            default: ''
        },
        // 该码类企业数（接口）
        count: {
            type: [String, Number],
            default: '—'
        }
    },
    computed: {
        current() {
            return {
                label: this.label || '—',
                count: this.count
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
