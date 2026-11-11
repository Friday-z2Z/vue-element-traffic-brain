import request from '@/utils/request'

// 角色列表 无分页
export function getRoles(params) {
    return request({
        url: '/sys/role/list',
        method: 'get',
        params
    })
}

// 角色列表 有分页
export function getRolesList(params) {
    return request({
        url: '/sys/role/page',
        method: 'get',
        params
    })
}

export function getRoleById(id) {
    return request({
        url: `/sys/role/${id}`,
        method: 'get'
    })
}

export function postRole(data) {
    return request({
        url: '/sys/role',
        method: 'post',
        data
    })
}

export function putRole(data) {
    return request({
        url: '/sys/role',
        method: 'put',
        data
    })
}

export function deleteRole(data) {
    return request({
        url: '/sys/role',
        method: 'delete',
        data
    })
}
