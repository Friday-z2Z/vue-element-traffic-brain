import store from '@/store'

/**
 * @param {Array} value
 * @returns {Boolean}
 */
export function checkPermission(value) {
    if (value && value instanceof Array && value.length > 0) {
        const permissions = store.getters && store.getters.permissions
        const _permissions = value

        const hasPermission = permissions.some(permission => {
            return _permissions.includes(permission)
        })
        return hasPermission
    } else {
        console.error(`need permissions! Like v-permission="['user:add']"`)
        return false
    }
}
