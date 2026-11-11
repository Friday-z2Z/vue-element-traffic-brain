<template>
    <div class="logo-box">
        <!-- 系统标题已包含在 header 背景图中，此处不再单独展示 -->
        <span v-if="$slots.default" class="extra">
            <slot />
        </span>
    </div>
</template>
<script>
export default {
    name: 'Logo',
    data() {
        return {
            // logoSrc: require('@/assets/common/logo.png')
        }
    },
    methods: {}
}
</script>
<style lang="scss" scoped>
.logo-box {
    min-width: fit-content;
    height: 100%;
    display: flex;
    align-items: center;
    // max-width: 300px;
    // flex: 1;
    margin: 0 10px;
    overflow: hidden;
    .logo {
        width: 24px;
        height: 24px;
        overflow: hidden;
        margin-right: 10px;
    }
    .extra {
        margin-left: 10px;
    }
}
</style>
