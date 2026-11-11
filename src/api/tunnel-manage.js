import request from '@/utils/request'

// 隧道列表
export function queryTunnelList(params) {
    return request({
        url: '/biz/tunnel/list',
        method: 'get',
        params
    })
}

// 新增隧道
export function addTunnel(data) {
    return request({
        url: '/biz/tunnel',
        method: 'post',
        data
    })
}

// 编辑隧道
export function updateTunnel(data) {
    return request({
        url: '/biz/tunnel',
        method: 'put',
        data
    })
}

// 删除隧道（存在停车区时不允许删除）
export function deleteTunnel(tunnelId) {
    return request({
        url: `/biz/tunnel/${tunnelId}`,
        method: 'delete'
    })
}

// 停车区列表
export function queryParkingAreaList(params) {
    return request({
        url: '/biz/area/list',
        method: 'get',
        params
    })
}

// 新增停车区
export function addParkingArea(data) {
    return request({
        url: '/biz/area',
        method: 'post',
        data
    })
}

// 编辑停车区
export function updateParkingArea(data) {
    return request({
        url: '/biz/area',
        method: 'put',
        data
    })
}

// 删除停车区
export function deleteParkingArea(areaId) {
    return request({
        url: `/biz/area/${areaId}`,
        method: 'delete'
    })
}

// 查询停车区设备配置（按 areaId 聚合回显 6 个页签）
export function queryDeviceConfig(areaId) {
    return request({
        url: `/biz/deviceConfig/${areaId}`,
        method: 'get'
    })
}

// 保存设备配置
export function saveDeviceConfig(data) {
    return request({
        url: '/tunnel-manage/parking-area/device-config',
        method: 'post',
        data
    })
}

// 保存诱导屏配置（有则更新无则插入）
export function saveGuideScreenConfig(data) {
    return request({
        url: '/biz/deviceConfig/guideScreen',
        method: 'post',
        data
    })
}

// 新增摄像机（前/后均可多台）
export function addCamera(data) {
    return request({
        url: '/biz/deviceConfig/camera',
        method: 'post',
        data
    })
}

// 修改摄像机
export function updateCamera(data) {
    return request({
        url: '/biz/deviceConfig/camera',
        method: 'put',
        data
    })
}

// 删除摄像机
export function deleteCamera(cameraId) {
    return request({
        url: `/biz/deviceConfig/camera/${cameraId}`,
        method: 'delete'
    })
}

// 保存可视对讲配置（页签"确认"）
export function saveVideoIntercomConfig(data) {
    return request({
        url: '/biz/deviceConfig/intercom',
        method: 'post',
        data
    })
}

// 保存情报板配置（页签"确认"）
export function saveLedConfig(data) {
    return request({
        url: '/biz/deviceConfig/ledConfig',
        method: 'post',
        data
    })
}

// 保存 IO 设备配置（页签"确认"）
export function saveIoConfig(data) {
    return request({
        url: '/biz/deviceConfig/ioConfig',
        method: 'post',
        data
    })
}

// 保存广播配置（页签"确认"）
export function saveBroadcastConfig(data) {
    return request({
        url: '/biz/deviceConfig/broadcast',
        method: 'post',
        data
    })
}

// 测试设备IP连通性（ICMP ping，10秒超时）
export function testDeviceIp(params) {
    return request({
        url: '/biz/area/testDeviceIp',
        method: 'post',
        params
    })
}

// 所属高速下拉
export function queryHighwayOptions() {
    return request({
        url: '/tunnel-manage/highway-options',
        method: 'get'
    })
}

// 管理单位下拉
export function queryOrgOptions() {
    return request({
        url: '/tunnel-manage/org-options',
        method: 'get'
    })
}
