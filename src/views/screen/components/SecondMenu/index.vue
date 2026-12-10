<template>
    <div class="second-menu">
        <div
            v-for="item in options"
            :key="item.key"
            :class="['second-menu-item', { active: item.key === value }]"
            @click="select(item.key)"
        >{{ item.label }}</div>
    </div>
</template>

<script>
export default {
    name: 'ScreenSecondMenu',
    props: {
        options: {
            type: Array,
            default: () => []
        },
        value: {
            type: String,
            default: ''
        }
    },
    methods: {
        select(key) {
            if (key !== this.value) {
                this.$emit('input', key)
            } else {
                // 再次点击当前页签：供页面自行退出专题/详情等临时视图
                this.$emit('reclick', key)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
