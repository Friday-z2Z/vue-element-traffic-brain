<template>
    <section class="app-main">
        <Menu
            v-if="menuSubject"
            v-show="menu.length > 0"
            mode="vertical"
            :data="menu"
            :unique-opened="false"
            class="subject-sub-menu"
        />
        <div class="router-view">
            <transition name="fade-transform" mode="out-in">
                <keep-alive :include="cachedViews" :exclude="excludeComponents">
                    <router-view :key="key" />
                </keep-alive>
            </transition>
        </div>
    </section>
</template>

<script>
import { mapGetters } from 'vuex'
import Menu from '@/layout/components/Menu'
import { findNodeOrRootByCustomFilter, completePath } from '@/utils/index'

export default {
    name: 'AppMain',
    components: { Menu },
    data() {
        return {
            excludeComponents: null
        }
    },
    computed: {
        cachedViews() {
            // 值为页面的name属性值
            const staticCachedViews = []
            const cachedViews = this.openCache ? this.$store.state.tagsView.cachedViews : []
            return staticCachedViews.concat(cachedViews)
        },
        key() {
            return this.$route.path
        },
        ...mapGetters([
            'userInfo',
            'menuSubject',
            'tagsView',
            'openCache',
            'originMenu'
        ]),
        menu() {
            const { path } = this.$route
            const { children = [] } = findNodeOrRootByCustomFilter(this.originMenu, (node) => completePath(node.url) === path, true) || {}

            return children
        }
    }
}
</script>

<style lang="scss" scoped>
.has-tags-view {
    .app-main {
        padding-top: $headerHeight * 2;
    }
}
.app-main {
    width: 100%;
    height: 100%;
    position: relative;
    overflow-y: auto;
    overflow-x: hidden;
    transition: all 0.25s;
    display: flex;
    padding-top: $headerHeight;
    .router-view {
        width: 0;
        flex: 1;
        background-color: var(--el-bg-color-page);
    }
    .view-content {
        height: 100%;
        overflow: auto;
        padding: 20px 32px 0 32px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        background-color: var(--el-bg-color);
        &-page {
            padding-bottom: 20px;
        }
    }
    .page-scroll {
        // height: 100%;
        overflow: auto;
        padding: 20px 32px;
        background-color: var(--el-bg-color-page);
    }
}
</style>
