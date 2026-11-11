<template>
    <el-container :class="['app-wrapper clearfix', { 'has-tags-view': tagsView }]">
        <el-header>
            <GlobalHeader />
        </el-header>
        <el-main>
            <app-main />
        </el-main>
    </el-container>
</template>

<script>
import { GlobalHeader, AppMain } from './components'
import ResizeMenu from './mixin/ResizeMenu'
import variables from '@/styles/element-variables.scss'
import { mapGetters } from 'vuex'

export default {
    name: 'Layout',
    components: {
        GlobalHeader,
        AppMain
    },
    mixins: [ResizeMenu],
    computed: {
        ...mapGetters(['tagsView'])
    },
    provide() {
        return {
            theme: variables.theme,
            device: this.device
        }
    }

}
</script>

<style lang="scss" scoped>
.app-wrapper {
    position: relative;
    height: 100%;
    width: 100%;
    .el-header {
        height: auto !important;
        padding: 0;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        z-index: 999;
        transition: height 0.25s;
    }
    .el-main {
        padding: 0;
        overflow: hidden;
    }
}
</style>
