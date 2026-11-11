import request from '@/utils/request'

// 导出类型下拉选
export function queryExportType(params) {
    return request({
        url: '/export/record/type/enum',
        method: 'get',
        params
    })
}

// 导出状态下拉选
export function queryExportStatus(params) {
    return request({
        url: '/export/record/status/enum',
        method: 'get',
        params
    })
}

// 列表
export function queryList(params) {
    return request({
        url: '/export/record/list',
        method: 'get',
        params
    })
}
