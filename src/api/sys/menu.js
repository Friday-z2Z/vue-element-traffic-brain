import request from '@/utils/request'

// 菜单列表
export function getMenu() {
    return request({
        url: '/sys/menu/list',
        method: 'get'
    })
}

// 当前用户可选择的菜单
export function getMenuByUser() {
    return request({
        url: '/sys/menu/list',
        method: 'get'
    })
}

export function getMenuById(id) {
    return request({
        url: `/sys/menu/${id}`,
        method: 'get'
    })
}

export function putMenu(data) {
    return request({
        url: '/sys/menu',
        method: 'put',
        data
    })
}

export function postMenu(data) {
    return request({
        url: '/sys/menu',
        method: 'post',
        data
    })
}

export function deleteMenu(id) {
    return request({
        url: `/sys/menu/${id}`,
        method: 'delete'
    })
}
