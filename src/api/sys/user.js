import request from '@/utils/request'

// 用户列表
export function getUsers(params) {
    return request({
        url: '/sys/user/page',
        method: 'get',
        params
    })
}

export function getUserById(id) {
    return request({
        url: `/sys/user/${id}`,
        method: 'get'
    })
}

export function putUser(data) {
    return request({
        url: '/sys/user',
        method: 'put',
        data
    })
}

export function postUser(data) {
    return request({
        url: '/sys/user',
        method: 'post',
        data
    })
}

export function resetPassword(userId) {
    return request({
        url: '/sys/user/resetPassword/' + userId,
        method: 'post'
    })
}

export function deleteUser(data) {
    return request({
        url: '/sys/user',
        method: 'delete',
        data
    })
}

export function getPermissions() {
    return request({
        url: 'sys/menu/permissions',
        method: 'get'
    })
}

// 修改用户绑定数据权限
export function updateBindDataPermissions(data) {
    return request({
        url: 'user/permission/save',
        method: 'post',
        data
    })
}

// 新增用户绑定数据权限
export function saveBindDataPermissions(data) {
    return request({
        url: 'user/create',
        method: 'post',
        data
    })
}

// 用户已绑定的数据权限
export function queryDataPermissions(params) {
    return request({
        url: 'user/permission/list',
        method: 'get',
        params
    })
}
