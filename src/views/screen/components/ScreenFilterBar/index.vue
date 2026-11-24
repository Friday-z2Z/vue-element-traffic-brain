<template>
    <div class="screen-filter-bar" :style="{ gap: `${gap}px` }">
        <slot />
    </div>
</template>

<script>
export default {
    name: 'ScreenFilterBar',
    props: {
        gap: { type: Number, default: 6 }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
