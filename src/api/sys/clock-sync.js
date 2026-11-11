import request from '@/utils/request'

// 查询时钟同步配置
export function getClockSync() {
    return request({
        url: '/system/ntpConfig',
        method: 'get'
    })
}

// 保存时钟同步配置
export function saveClockSync(data) {
    return request({
        url: '/system/ntpConfig',
        method: 'put',
        data
    })
}

// 测试 NTP 服务器连通性（不传 server 时测试已保存的地址）
export function testClockSync(params) {
    return request({
        url: '/system/ntpConfig/test',
        method: 'post',
        params
    })
}
