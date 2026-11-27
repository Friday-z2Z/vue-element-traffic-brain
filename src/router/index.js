import Vue from 'vue'
import Router from 'vue-router'
import PATH from 'path'

Vue.use(Router)

/* Layout */
import Layout from '@/layout'

/* Router Modules */

/**
 * Note: sub-menu only appear when route children.length >= 1
 * Detail see: https://panjiachen.github.io/vue-element-admin-site/guide/essentials/router-and-nav.html
 *
 * hidden: true                   if set true, item will not show in the sidebar(default is false)
 * alwaysShow: true               if set true, will always show the root menu
 *                                if not set alwaysShow, when item has more than one children route,
 *                                it will becomes nested mode, otherwise not show the root menu
 * redirect: noRedirect           if set noRedirect will no redirect in the breadcrumb
 * name:'router-name'             the name is used by <keep-alive> (must set!!!)
 * meta : {
    roles: ['admin','editor']    control the page roles (you can set multiple roles)
    title: 'title'               the name show in sidebar and breadcrumb (recommend set)
    icon: 'svg-name'/'el-icon-x' the icon show in the sidebar
    noCache: true                if set true, the page will no be cached(default is false)
    affix: true                  if set true, the tag will affix in the tags-view
    breadcrumb: false            if set false, the item will hidden in breadcrumb(default is true)
    activeMenu: '/example/list'  if set path, the sidebar will highlight the path you set
  }
 */

/**
 * constantRoutes
 * a base page that does not have permission requirements
 * all roles can be accessed
 */
export const constantRoutes = [
    {
        path: '/redirect',
        component: Layout,
        hidden: true,
        children: [
            {
                path: '/redirect/:path(.*)',
                component: () => import('@/views/redirect/index'),
                meta: { static: true }
            }
        ]
    }
]

// 自动读取文件配置路由
// views/layouts 使用 lazy 模式：页面与布局组件按路由分包懒加载，
// 避免 echarts / echarts-gl 等重依赖被同步打进首屏 chunk-libs
const views = require.context(
    '../views',
    true,
    /^(?!.*\/(components)\/).*\/index\.vue$/,
    'lazy'
)
const layouts = require.context('../views', true, /\/layout\/index\.vue$/, 'lazy')
const pages = require.context('../views', true, /\page.js$/)
const pageKeys = pages.keys()

// 安全地获取模块
const safeGetModule = (context, key) => {
    try {
        const module = context(key)
        return module && module.default ? module.default : module
    } catch (e) {
        console.warn(`Failed to load module: ${key}`, e)
        return null
    }
}

// 懒加载 context：返回异步组件工厂（vue-router 的 component 支持返回 Promise 的函数）
const safeGetAsyncComponent = (context, key) => () => context(key)

// 递归生成路由配置
const generateRoutes = (path, module, defaultLayout = Layout) => {
    const pageKey = pageKeys.find((key) => key.includes(path))
    const meta = pageKey ? safeGetModule(pages, pageKey) : {}

    // 路径拆分
    const pathSegments = path.split('/').filter(Boolean)

    // 逐级查找布局
    let currentLayout = defaultLayout
    for (let i = pathSegments.length; i > 0; i--) {
        const subPath = `./${pathSegments
            .slice(0, i)
            .join('/')}/layout/index.vue`
        if (layouts.keys().includes(subPath)) {
            currentLayout = safeGetAsyncComponent(layouts, subPath)
            break
        }
    }

    // 基础路由配置
    // 注意:包装路由不设 name,否则会与子路由 index 的默认 name(`${path}-index`)重复,
    // 触发 vue-router 的 Duplicate named routes definition 警告
    const route = {
        path: path,
        meta,
        component: currentLayout,
        children: []
    }

    // 如果有子路由
    if (module.children) {
        route.children = module.children.map((child) => {
            const childPath = `${path}/${child.path}`
            return generateRoutes(childPath, child.component, currentLayout)
        })
    } else {
        // 添加默认的index路由
        route.children.push({
            path: 'index',
            name: meta.name || `${path.replace(/\//g, '-')}-index`,
            meta,
            component: module
        })
    }

    return route
}

const routes = views
    .keys()
    .map((item) => {
        const module = safeGetAsyncComponent(views, item)
        if (!module) return null

        const path = PATH.resolve(
            item.replace('./', '').replace('/index.vue', '')
        )
        return generateRoutes(path, module)
    })
    .filter(Boolean)

const createRouter = () =>
    new Router({
        // mode: 'history', // require service support
        scrollBehavior: () => ({ y: 0 }),
        // routes: routes.concat(constantRoutes),
        routes: constantRoutes.concat(routes)
    })

const router = createRouter()

// Detail see: https://github.com/vuejs/vue-router/issues/1234#issuecomment-357941465
export function resetRouter() {
    const newRouter = createRouter()
    router.matcher = newRouter.matcher // reset router
}

export default router
