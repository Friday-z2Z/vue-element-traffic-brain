import request from '@/utils/request'

// 查询白名单车辆列表
export function queryWhitelistVehicleList(query) {
    return request({
        url: '/biz/whitelist/list',
        method: 'get',
        params: query
    })
}

// 新增白名单车辆
export function addWhitelistVehicle(data) {
    return request({
        url: '/biz/whitelist',
        method: 'post',
        data
    })
}

// 编辑白名单车辆
export function updateWhitelistVehicle(data) {
    return request({
        url: '/biz/whitelist',
        method: 'put',
        data
    })
}

// 删除白名单车辆
export function deleteWhitelistVehicle(ids) {
    const whitelistIds = Array.isArray(ids) ? ids.join(',') : ids
    return request({
        url: `/biz/whitelist/${whitelistIds}`,
        method: 'delete'
    })
}
