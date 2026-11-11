import request from '@/utils/request'

// 文件下载
export function downloadFileByFileId(fileId) {
    return request({
        url: `file/download/${fileId}`,
        method: 'get',
        responseType: 'blob',
        timeout: 0
    })
}

// 获取实时监控
export function queryFlv(params, requestConfig) {
    return request({
        url: '/camera/liveUrl',
        method: 'get',
        params,
        requestConfig
    })
}

// 获取事件录像
export function queryEventVideo(params, requestConfig) {
    return request({
        url: '/camera/eventPlayback',
        method: 'get',
        params,
        requestConfig
    })
}

// 获取点位录像
export function queryCameraVideo(params, requestConfig) {
    return request({
        url: '/camera/videoPlayback',
        method: 'get',
        params,
        requestConfig
    })
}

// 字典表统一接口
export function queryDictOptionsByType(params) {
    return request({
        url: 'dict/getDictByType',
        method: 'get',
        params
    })
}
