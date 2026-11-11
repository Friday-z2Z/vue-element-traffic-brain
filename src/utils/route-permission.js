import store from '@/store'
import router from '@/router'
import { completePath } from '@/utils'

/**
 * @param {String} value
 * @returns {Boolean}
 */
export function checkRoutePermission(value) {
    if (value && typeof value === 'string') {
        const permissionsRoutes = store.getters && store.getters.permission_routes
        // 约定式路由
        const stipulationRoutes = router.options.routes

        const routePath = value

        // 判断routePath 是否在 permissionsRoutes、stipulationRoutes 中都存在
        const hasPermission = permissionsRoutes.some(permissionRoute => {
            return routePath === completePath(permissionRoute.path)
        })

        const hasStipulation = stipulationRoutes.some(stipulationRoute => {
            return routePath === completePath(stipulationRoute.path)
        })

        return hasPermission && hasStipulation
    } else {
        console.error(`need route! Like v-permission="route path"`)
        return false
    }
}
