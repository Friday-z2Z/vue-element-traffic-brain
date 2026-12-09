import request from '@/utils/request'

export function getMajorTaskOverview(params) {
    return request({ url: '/v1/governance/major-tasks/overview', method: 'get', params })
}

export function getMajorTaskTrends(params) {
    return request({ url: '/v1/governance/major-tasks/trends', method: 'get', params })
}

export function getMajorTaskList(params) {
    return request({ url: '/v1/governance/major-tasks', method: 'get', params })
}
