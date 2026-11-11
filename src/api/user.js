import request from '@/utils/request'

export function login(data) {
    return request({
        url: '/login',
        method: 'post',
        data
    })
}

export function getInfo() {
    return request({
        url: '/sys/user/info',
        method: 'get'
    })
}

// 根据用户查询对应所属部门
export function getDepartmentByUser() {
    return request({
        url: '/sys/department/listByUserId',
        method: 'get'
    })
}

export function logout() {
    return request({
        url: '/logout',
        method: 'post'
    })
}

export function getMenu() {
    return request({
        url: '/sys/menu/nav',
        method: 'get'
    })
}

export function getPermissions() {
    return request({
        url: '/sys/menu/permissions',
        method: 'get'
    })
}

export function getAllPermissions() {
    return request({
        url: '/sys/menu/allPermissions',
        method: 'get'
    })
}

export function updatePassword(data) {
    return request({
        url: '/sys/user/password',
        method: 'put',
        data
    })
}
