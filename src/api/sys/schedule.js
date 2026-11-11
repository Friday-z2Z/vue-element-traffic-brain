import request from '@/utils/request'

// 列表
export function queryList(params) {
    return request({
        url: '/sys/schedule/list',
        method: 'get',
        params
    })
}

// 查询info
export function queryInfo(jobId) {
    return request({
        url: `/sys/schedule/info/${jobId}`,
        method: 'get'
    })
}

// 新增
export function scheduleSave(data) {
    return request({
        url: '/sys/schedule/save',
        method: 'post',
        data
    })
}

// 修改
export function scheduleUpdate(data) {
    return request({
        url: '/sys/schedule/update',
        method: 'post',
        data
    })
}

// 删除
export function deleteSchedule(data) {
    return request({
        url: '/sys/schedule/delete',
        method: 'post',
        data
    })
}

// 暂停
export function pauseSchedule(data) {
    return request({
        url: '/sys/schedule/pause',
        method: 'post',
        data
    })
}

// 恢复
export function recoverSchedule(data) {
    return request({
        url: '/sys/schedule/resume',
        method: 'post',
        data
    })
}

// 立即执行
export function immediateExecuteSchedule(data) {
    return request({
        url: '/sys/schedule/run',
        method: 'post',
        data
    })
}

// 日志列表
export function queryLogList(params) {
    return request({
        url: '/sys/scheduleLog/list',
        method: 'get',
        params
    })
}
