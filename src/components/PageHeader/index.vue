<template>
    <div class="page-header">
        <div class="page-header__left">
            <slot name="icon">
                <svg-icon v-if="currentIcon" :icon-class="currentIcon" class="page-header__icon" />
            </slot>
            <slot name="title">
                <span class="page-header__title">{{ currentTitle }}</span>
            </slot>
        </div>
        <div v-if="$slots.default" class="page-header__right">
            <slot />
        </div>
    </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { findNodeOrRootByCustomFilter, completePath } from '@/utils/index'

export default {
    name: 'PageHeader',
    props: {
        // 自定义图标，默认取当前菜单节点的 icon
        icon: {
            type: String,
            default: ''
        },
        // 自定义标题，默认取当前菜单名称（pageTitle 来自全局 mixin）
        title: {
            type: String,
            default: ''
        }
    },
    computed: {
        ...mapGetters(['originMenu']),
        currentIcon() {
            if (this.icon) return this.icon
            const { path } = this.$route
            const node = findNodeOrRootByCustomFilter(this.originMenu, (item) => completePath(item.url) === path)
            return node?.icon || ''
        },
        currentTitle() {
            return this.title || this.pageTitle
        }
    }
}
</script>
<style lang="scss" scoped>
.page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    &__left {
        display: flex;
        align-items: center;
        min-width: 0;
    }
    &__icon {
        font-size: 16px;
        margin-right: 8px;
    }
    &__title {
        font-weight: 600;
        font-size: 16px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }
    &__right {
        display: flex;
        align-items: center;
        margin-left: 16px;
    }
}
</style>
