import request from '@/utils/request'

// 查询推送配置
export function getPushConfig() {
    return request({
        url: '/system/pushConfig',
        method: 'get'
    })
}

// 保存推送配置
export function savePushConfig(data) {
    return request({
        url: '/system/pushConfig',
        method: 'put',
        data
    })
}

// 测试推送地址连通性（不传 url 时测试已保存的地址）
export function testPushConfig(params) {
    return request({
        url: '/system/pushConfig/test',
        method: 'post',
        params
    })
}
