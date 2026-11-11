<template>
    <el-button plain class="icon-panel clickable">
        <slot />
    </el-button>
</template>
<script>
export default {
    name: 'IconPanel',
    props: {
        active: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {}
    },
    methods: {}
}
</script>
<style lang="scss" scoped>
.icon-panel {
    border-radius: 4px;
    padding: 3px 10px;
    font-size: 14px;
    text-align: center;
    cursor: pointer;
    transition: 0.25s;
    &~& {
        margin-left: 10px;
    }
}
</style>
