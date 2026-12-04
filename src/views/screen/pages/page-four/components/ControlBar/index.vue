<template>
    <div class="enterprise-control-bar">
        <button
            v-for="item in tabs"
            :key="item.key"
            type="button"
            :class="['enterprise-control-bar__item', { 'is-active': item.key === value }]"
            @click="select(item.key)"
        >{{ item.label }}</button>
    </div>
</template>

<script>
export default {
    name: 'EnterpriseControlBar',
    props: {
        tabs: {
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
            if (key === this.value) return
            this.$emit('input', key)
            this.$emit('change', key)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
