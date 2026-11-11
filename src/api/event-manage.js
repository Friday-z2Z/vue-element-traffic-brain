import request from '@/utils/request'

// 车辆驻留事件列表
export function getEventRecordList(params) {
    return request({
        url: '/event/record/list',
        method: 'get',
        params
    })
}

// 车辆驻留事件导出
export function eventRecordExport(data) {
    return request({
        url: '/event/record/export',
        method: 'post',
        data
    })
}

// 事件详情
export function getEventRecord(recordId) {
    return request({
        url: `/event/record/${recordId}`,
        method: 'get'
    })
}

// 事件列表（eventType：1其它事件 2紧急通话）
export function getEventList(params) {
    return request({
        url: '/event/list',
        method: 'get',
        params
    })
}

// 查询全局默认超时时长
export function getTimeoutConfig(params) {
    return request({
        url: '/event/record/timeoutConfig',
        method: 'get',
        params
    })
}

// 设置全局默认超时时长
export function setTimeoutConfig(data) {
    return request({
        url: '/event/record/timeoutConfig',
        method: 'post',
        data
    })
}
