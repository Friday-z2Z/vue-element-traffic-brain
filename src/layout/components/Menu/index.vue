<template>
    <div :class="['menu', 'menu-box', { 'sub-menu': data.length > 0 }, side ? `side-${side}` : '']">
        <el-menu
            :default-active="activeMenu"
            :mode="mode"
            :unique-opened="uniqueOpened"
            v-bind="$attrs"
            menu-trigger="hover"
        >
            <sidebar-item v-for="route in menus" :key="route.id" :item="route" />
        </el-menu>
    </div>
</template>
<script>
import { mapGetters } from 'vuex'
import SidebarItem from './SidebarItem'
import { findNodeOrRootByCustomFilter, completePath } from '@/utils/index'

export default {
    name: 'Menu',
    components: { SidebarItem },
    props: {
        mode: {
            type: String,
            default: 'horizontal',
            validator(value) {
                return ['vertical', 'horizontal'].indexOf(value) !== -1
            }
        },
        uniqueOpened: {
            type: Boolean,
            default: false
        },
        data: {
            type: Array,
            default: () => []
        },
        // 菜单分布在标题两侧：left 取前一半，right 取后一半；为空时不拆分
        side: {
            type: String,
            default: ''
        }
    },
    computed: {
        ...mapGetters([
            'originMenu'
        ]),
        menus() {
            const list = this.data.length > 0 ? this.data : (this.originMenu || [])
            // 垂直模式或未指定 side 时不拆分
            if (!this.side || this.mode === 'vertical') return list
            const half = Math.ceil(list.length / 2)
            return this.side === 'left' ? list.slice(0, half) : list.slice(half)
        },
        activeMenu() {
            const { path } = this.$route
            const node = findNodeOrRootByCustomFilter(this.originMenu, (node) => completePath(node.url) === path)
            // el-menu 的 default-active 要求字符串，与 SidebarItem 的 String(item.id) 对齐
            return node?.id != null ? String(node.id) : ''
        }
    }
}
</script>
<style lang="scss">
.menu {
    &.sub-menu {
        width: 240px;
        box-sizing: border-box;
        margin: 0;
        flex: none;
        overflow: auto;
        border-right: 1px solid var(--el-border-color-light);
        padding: 20px 10px;
        .el-menu-item {
            border-radius: 4px;
            &:not(.is-active):hover {
                background-color: var(--el-fill-color-lighter);
            }
        }
        // 竖向菜单选中：四周边框，从四周向中心渐变到透明
        .el-menu .el-menu-item.is-active,
        .el-menu .el-menu-item.is-active:hover,
        .el-menu .el-menu-item.is-active:focus {
            border: 1px solid rgba($--color-primary, 0.75);
            background: radial-gradient(ellipse at center, rgba($--color-primary, 0) 50%, rgba($--color-primary, 0.5) 100%);
        }
        .el-submenu__title {
            border-radius: 4px 4px 0 0;
        }
        .menu-item~.menu-item {
            margin-top: 4px;
        }
        &::-webkit-scrollbar {
            width: 0;
            display: none;
        }
    }
    .el-menu {
        border: none !important;
        .el-menu-item *, .el-submenu__title * {
            vertical-align: middle;
            color: var(--el-text-color-regular);
        }
        .el-submenu.is-active>.el-submenu__title {
            border-bottom-width: 2px;
            border-bottom-style: solid;
        }
        .el-menu-item.is-active {
            // light-9 由 transparent 混合生成偏暗，改用主题色低透明度（竖向样式在 sub-menu 中覆盖）
            background-color: rgba($--color-primary, 0.08);
            color: $--color-primary;
        }
        &.el-menu--horizontal {
            width: 100%;
            flex: 1;
            overflow: hidden;
            display: flex;
            place-content: flex-end;
            background-color: transparent;
            .el-menu-item {
                border-bottom-color: transparent;
                display: flex;
                align-items: center;
            }
            .el-submenu__title {
                padding: 0 15px;
            }
            .el-submenu__title, .el-menu-item {
                display: flex;
                align-items: center;
                height: $headerHeight;
                line-height: $headerHeight;
            }
            .el-submenu__icon-arrow {
                position: static;
                margin-left: 8px;
                vertical-align: middle;
                margin-top: 0;
            }
        }
    }
    &.side-left .el-menu.el-menu--horizontal {
        place-content: flex-end;
    }
    &.side-right .el-menu.el-menu--horizontal {
        place-content: flex-start;
    }
}
.el-menu--horizontal .el-menu--popup {
    border-radius: 8px;
    padding: 0;
    .el-menu-item, .el-submenu__title {
        height: 40px;
        line-height: 40px;
        padding-inline: 16px;
        margin-inline: 4px;
        margin-block: 4px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        .el-submenu__icon-arrow {
            position: static;
            margin: 0;
            margin-left: auto;
        }
        &.is-active {
            background-color: rgba($--color-primary, 0.08) !important;
            color: $--color-primary;
        }
    }
    .el-menu-item:not(.is-disabled):hover {
        background-color: var(--el-fill-color-lighter);
    }
}
</style>
