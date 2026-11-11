import store from '@/store'

function checkPermission(el, binding) {
    const { value } = binding
    const permissions = store.getters && store.getters.permissions

    if (value && value instanceof Array) {
        if (value.length > 0) {
            const permissionArray = value

            const hasPermission = permissions.some(permission => {
                return permissionArray.includes(permission)
            })

            if (!hasPermission) {
                el.parentNode && el.parentNode.removeChild(el)
            }
        }
    } else {
        throw new Error(`mo permissions! Like v-permission="['user:add']"`)
    }
}

export default {
    inserted(el, binding) {
        checkPermission(el, binding)
    },
    update(el, binding) {
        checkPermission(el, binding)
    }
}
