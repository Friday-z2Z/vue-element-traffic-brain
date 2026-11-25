<template>
    <div class="screen-header">
        <div v-for="group in menuGroups" :key="group.side" :class="['menu', group.side]">
            <router-link
                v-for="item in group.items"
                :key="item.path"
                :to="item.path"
                :class="['menu-item', { active: item.path === $route.path }]"
            >{{ item.title }}</router-link>
        </div>
        <!-- 顶部大标题「宁波交通大脑」热区：大屏内的隐藏交互入口（如连续点击 3 下） -->
        <div class="screen-header__title" @click="$EventBus.$emit('header-title-click')" />
    </div>
</template>

<script>
// 以 page.js 作为菜单数据源，构建期即可确定全部菜单，无需 mounted 再查询
const pages = require.context('@/views/screen/pages', true, /page\.js$/)
const menuList = pages.keys()
    .map(key => ({
        ...pages(key).default,
        path: `/screen/pages/${key.replace(/^\.\//, '').replace(/\/page\.js$/, '')}/index`
    }))
    .sort((a, b) => a.order - b.order)

const half = Math.ceil(menuList.length / 2)
const menuGroups = [
    { side: 'left', items: menuList.slice(0, half) },
    { side: 'right', items: menuList.slice(half) }
]

export default {
    name: 'ScreenHeader',
    data() {
        return { menuGroups }
    }
}
</script>
<style lang='scss' scoped>
@import './index.scss';
</style>
