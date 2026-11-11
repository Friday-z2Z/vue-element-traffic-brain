import request from '@/utils/request'

// 操作日志列表
export function queryPushLogList(params) {
    return request({
        url: '/sys/log/list',
        method: 'get',
        params
    })
}

// 列表导出
export function exportDataRecordList(params) {
    return request({
        url: '/sys/log/export',
        method: 'get',
        params
    })
}
