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
import { codingOptions } from '../../coding'

export default {
    name: 'CodingFloatingPanel',
    props: {
        code: {
            type: String,
            default: ''
        }
    },
    computed: {
        current() {
            return codingOptions.find(item => item.value === this.code) || codingOptions[0]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
