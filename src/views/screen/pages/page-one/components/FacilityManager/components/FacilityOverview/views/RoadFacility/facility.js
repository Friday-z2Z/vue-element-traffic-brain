// 公路/港航 - 设施设备视图数据映射
// 接口 GET /v1/link/devices/overview?domain=road|port
import { formatShare } from '../../constants'

// 设备概览（本年度累计）：联网设备接口无对应字段，置空
export function buildDeviceOverview(overview, typeCount) {
    const pick = value => (value == null ? '' : value)
    return [
        { key: 'type', value: typeCount, unit: '类', label: '设备类型' },
        { key: 'total', value: pick(overview && overview.total), unit: '处', label: '设备总量' },
        { key: 'network', value: '', unit: '处', label: '联网设备' },
        { key: 'offline', value: pick(overview && overview.offlineCount), unit: '处', label: '离线设备', tone: 'orange' }
    ]
}

// 设备在线情况分析：在线/离线/停用 = overview.onlineCount / offlineCount / disabledCount
export function buildOnlineData(overview) {
    const onlineRate = overview && overview.averageOnlineRate != null ? overview.averageOnlineRate : ''
    const total = Number(overview && overview.total) || 0
    const states = [
        { key: 'online', label: '在线', value: overview ? overview.onlineCount : null, color: '#22c7a5' },
        { key: 'offline', label: '离线', value: overview ? overview.offlineCount : null, color: '#e94663' },
        { key: 'disabled', label: '停用', value: overview ? overview.disabledCount : null, color: '#f5a623' }
    ].map((item) => {
        const num = Number(item.value) || 0
        const percent = total ? formatShare(num / total * 100) : ''
        return {
            ...item,
            value: item.value == null ? '' : item.value,
            percent,
            width: total ? Number(percent) : 0
        }
    })
    const onlinePie = states
        .filter(item => item.value !== '')
        .map(item => ({ name: item.label, value: Number(item.value) || 0, color: item.color }))
    return { onlineRate, onlineStates: states, onlinePie }
}

// 设备分布（按区县）：接口未承诺 regionCode 维度，返回空时该板块留空；右上角在线率接口未提供，置空
export function buildDeviceDistribution(items, nameMap) {
    const list = items || []
    const max = Math.max(...list.map(item => Number(item.total) || 0), 1)
    return list.map(item => ({
        name: (nameMap && nameMap[item.dimension]) || item.dimension,
        value: item.total == null ? '' : item.total,
        percent: '',
        width: Math.round((Number(item.total) || 0) / max * 100)
    }))
}
