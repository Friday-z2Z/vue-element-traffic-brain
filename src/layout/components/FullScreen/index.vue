<template>
    <svg-icon :icon-class="isFullscreen ? 'solar-quit-full-screen' : 'solar-full-screen'" class="cursor" @click="changeFullscreen" />
</template>
<script>
import screenfull from 'screenfull'

export default {
    name: 'Screenfull',
    data() {
        return {
            isFullscreen: false
        }
    },
    mounted() {
        screenfull.on('change', this.change)
    },
    unmounted() {
        screenfull.off('change', this.change)
    },
    methods: {
        changeFullscreen() {
            const fullDom = document.getElementById('fullscreen')
            screenfull.toggle(fullDom || null)
        },
        change() {
            this.isFullscreen = screenfull.isFullscreen
            this.$store.dispatch('app/setFullScreen', this.isFullscreen)
        }
    }
}
</script>
<style lang="scss">
:not(:root):-webkit-full-screen, .fullscreen{
    background: var(--el-bg-color, '#141414') !important;
}
:not(:root):-webkit-full-screen::backdrop, .fullscreen{
    background: var(--el-bg-color, '#141414') !important;
}
:not(:root):fullscreen, .fullscreen{
    background: var(--el-bg-color, '#141414') !important;
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: auto !important;
}
:not(:root):-moz-full-screen::backdrop, .fullscreen{
    background: var(--el-bg-color, '#141414') !important;
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: auto !important;
}
:not(:root):-ms-fullscreen::backdrop, .fullscreen{
    background: var(--el-bg-color, '#141414') !important;
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: auto !important;
}
</style>
