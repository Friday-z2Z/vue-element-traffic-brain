import request from '@/utils/request'

// 查询网络设置
export function getNetworkConfig() {
    return request({
        url: '/system/networkConfig',
        method: 'get'
    })
}

// 保存网络设置
export function saveNetworkConfig(data) {
    return request({
        url: '/system/networkConfig',
        method: 'put',
        data
    })
}
