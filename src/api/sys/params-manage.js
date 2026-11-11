import request from '@/utils/request'

// 参数管理列表
export function queryPushLogList(params) {
    return request({
        url: '/sys/config/list',
        method: 'get',
        params
    })
}

// 参数管理保存
export function saveOrUpdate(data) {
    return request({
        url: '/sys/config/saveOrUpdate',
        method: 'post',
        data
    })
}

// 参数值数据类型
export function configValueType(params) {
    return request({
        url: '/sys/config/configValueType',
        method: 'get',
        params
    })
}

// 删除
export function delConfig(configKey) {
    return request({
        url: `/sys/config/delete/${configKey}`,
        method: 'post'
    })
}
