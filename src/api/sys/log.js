import request from '@/utils/request'

// 系统日志列表
export function queryPushLogList(params) {
    return request({
        url: '/log/list',
        method: 'get',
        params
    })
}

// 列表导出
export function exportDataRecordList(params) {
    return request({
        url: '/log/get',
        method: 'get',
        params
    })
}
