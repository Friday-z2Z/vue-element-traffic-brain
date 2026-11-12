import router from './router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import getPageTitle from '@/utils/get-page-title'

// 恢复登录时，一并取消下面 4 行的注释
// import store from './store'
// import { getToken } from '@/utils/auth'
// import { checkRoutePermission } from '@/utils/route-permission'
// import { completePath } from '@/utils'

NProgress.configure({ showSpinner: false })

/*
 * 登录与权限校验暂时关闭：进入系统直接访问「内畅外联」大屏。
 * 恢复登录时：取消本段注释、恢复上方 import，并删除文件末尾的临时守卫。
router.beforeEach(async(to, from, next) => {
    NProgress.start()

    document.title = getPageTitle()

    const whiteList = ['/']

    if (!to.path.endsWith('/index') && !whiteList.includes(to.path)) {
        next({ path: completePath(to.path), replace: true })
        NProgress.done()
        return
    }

    if (to?.meta?.withoutPermissionCheck) {
        if (to?.meta?.clearCache) {
            store.dispatch('user/resetToken')
        }
        next()
        NProgress.done()
        return
    }

    function checkRoutePermissionBeforeEach(path) {
        const defaultRoute = completePath(
            store.getters.permission_routes[0].path
        )
        if (path === '/') {
            next({ path: defaultRoute, replace: true })
        } else {
			to?.meta?.static
			    ? next()
			    : checkRoutePermission(path)
			        ? next()
			        : next({ path: '/404/index', replace: true })
        }
    }

    const hasToken = getToken()
    if (hasToken) {
        if (Object.keys(store.getters.userInfo).length > 0) {
            checkRoutePermissionBeforeEach(to.path)
        } else {
            try {
                // 获取更新时间
                store.dispatch('app/queryUpdateTime')
                // 获取按钮级权限 因mock数据没写所以暂时注释改行，实际开发请自行解开
                await store.dispatch('permission/getPermissions')
                // 获取用户信息
                store.dispatch('user/getInfo')
                // 获取菜单
                const menu = await store.dispatch('user/getMenu')

                // 生成对应路由和权限校验做出对应的拦截
                store.dispatch('permission/generateRoutes', menu)

                checkRoutePermissionBeforeEach(to.path)
            } catch (error) {
                // 重置信息后退出
                store.dispatch('user/resetToken')
                next(`/login/index`)
                NProgress.done()
            }
        }
    } else {
        store.dispatch('user/resetToken')
        next(`/login/index`)
        NProgress.done()
    }
})
*/

// 临时守卫：跳过登录校验，根路径直接进入「内畅外联」页面
router.beforeEach((to, from, next) => {
    NProgress.start()
    document.title = getPageTitle()

    if (to.path === '/' || to.path.startsWith('/login')) {
        next({ path: '/screen/pages/page-one/index', replace: true })
        NProgress.done()
        return
    }
    next()
})

router.afterEach(() => {
    NProgress.done()
})
