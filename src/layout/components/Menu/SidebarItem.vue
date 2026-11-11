<template>
    <div v-if="!item.hidden" class="menu-item">
        <template v-if="!item.children || item.children.length === 0">
            <app-link :to="resolvePath(item.url)">
                <el-menu-item :index="String(item.id)" :class="{'submenu-title-noDropdown':!isNest}" :disabled="!item.url">
                    <item :icon="item.icon" :title="item.name" />
                </el-menu-item>
            </app-link>
        </template>

        <el-submenu v-else ref="subMenu" :index="String(item.id)">
            <template slot="title">
                <item v-if="item" :icon="item.icon" :title="item.name" />
            </template>
            <sidebar-item
                v-for="child in item.children"
                :key="child?.id"
                :is-nest="true"
                :item="child"
                class="nest-menu"
            />
        </el-submenu>
    </div>
</template>

<script>
import path from 'path'
import { isExternal } from '@/utils/validate'
import Item from './Item'
import AppLink from './Link'
import FixiOSBug from './FixiOSBug'

export default {
    name: 'SidebarItem',
    components: { Item, AppLink },
    mixins: [FixiOSBug],
    props: {
    // route object
        item: {
            type: Object,
            required: true
        },
        isNest: {
            type: Boolean,
            default: false
        },
        basePath: {
            type: String,
            default: ''
        }
    },
    methods: {
        resolvePath(routePath = '') {
            if (!routePath) {
                return ''
            }
            if (isExternal(routePath)) {
                return routePath
            }
            if (isExternal(this.basePath)) {
                return this.basePath
            }
            const __path = path.resolve(this.basePath, routePath)

            return __path.endsWith('/index') ? __path : path.normalize(`${__path}/index`)
        }
    }
}
</script>
