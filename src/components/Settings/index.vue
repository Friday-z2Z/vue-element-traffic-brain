<template>
    <el-form label-width="100px" class="settings">
        <el-form-item label="菜单专题">
            <el-switch v-model="menuSubject" />
            <span class="description">
                开启后，上方菜单将以专题形式展示，左侧将以子菜单形式展示。
            </span>
        </el-form-item>
        <!-- <el-form-item label="面包屑">
            <el-switch v-model="breadcrumbView" />
            <span class="description">
                开启后，上方菜单处将展示当前页面所在位置。
            </span>
        </el-form-item> -->
        <el-form-item label="多标签视图">
            <el-switch v-model="tagsView" />
            <span class="description">
                开启后，顶部将保留历史浏览的页面标签。
            </span>
        </el-form-item>
        <el-form-item label="页面缓存">
            <el-switch v-model="openCache" />
            <span class="description">
                开启后，浏览过的页面将作缓存记录。
            </span>
        </el-form-item>
    </el-form>
</template>
<script>
export default {
    name: 'Settings',
    data() {
        return {}
    },
    computed: {
        menuSubject: {
            get() {
                return this.$store.state.settings.menuSubject
            },
            set(val) {
                this.$store.dispatch('settings/changeSetting', {
                    key: 'menuSubject',
                    value: val
                })
            }
        },
        breadcrumbView: {
            get() {
                return this.$store.state.settings.breadcrumbView
            },
            set(val) {
                this.$store.dispatch('settings/changeSetting', {
                    key: 'breadcrumbView',
                    value: val
                })
            }
        },
        tagsView: {
            get() {
                return this.$store.state.settings.tagsView
            },
            set(val) {
                this.$store.dispatch('settings/changeSetting', {
                    key: 'tagsView',
                    value: val
                })
            }
        },
        openCache: {
            get() {
                return this.$store.state.settings.openCache
            },
            set(val) {
                this.$store.dispatch('settings/changeSetting', {
                    key: 'openCache',
                    value: val
                })
            }
        }
    }
}
</script>
<style lang="scss" scoped>
.settings {
    .description {
        font-size: 12px;
        color: var(--el-text-color-secondary);
        margin-left: 10px;
    }
}
</style>
