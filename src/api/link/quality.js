import request from '@/utils/request'

// 甬路品质总览：履约考勤 / 试验检测 / 质量工单 / 工程管理预警
export function getQualityOverview(params) {
    return request({
        url: '/v1/link/quality/overview',
        method: 'get',
        params
    })
}
