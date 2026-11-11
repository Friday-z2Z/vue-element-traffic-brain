import request from '@/utils/request'

// 查询操作日志列表
export function queryLogList(params) {
    return request({
        url: '/monitor/operlog/list',
        method: 'get',
        params
    })
}

// 查询操作内容下拉选项（操作模块 title 去重）
export function queryOperlogTitles() {
    return request({
        url: '/monitor/operlog/titles',
        method: 'get'
    })
}
