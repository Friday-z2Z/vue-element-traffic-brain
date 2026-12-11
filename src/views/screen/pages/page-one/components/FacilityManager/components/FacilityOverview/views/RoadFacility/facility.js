// 公路/港航 - 设施设备视图数据映射
// 接口 GET /v1/link/devices/overview?domain=road|port
import { formatShare } from '../../constants'

// 设备概览：联网设备取有联网状态时的已接入网络数。
export function buildDeviceOverview(overview, typeCount) {
    const pick = value => (value == null ? '' : value)
    return [
        { key: 'type', value: typeCount, unit: '类', label: '设备类型' },
        { key: 'total', value: pick(overview && overview.total), unit: '处', label: '设备总量' },
        { key: 'network', value: overview && overview.knownNetworkCount > 0 ? pick(overview.networkedCount) : '', unit: '处', label: '联网设备' },
        { key: 'offline', value: pick(overview && overview.offlineCount), unit: '处', label: '离线设备', tone: 'orange' }
    ]
}

// 设备在线情况分析：在线/离线/停用 = overview.onlineCount / offlineCount / disabledCount
// 「X 类」角标取 distribution.status 各组 deviceCategoryCount（按设备类型去重计数）；
// 无对应分组 = 数据缺失置空，deviceCategoryCount=0 是有效值要显示
export function buildOnlineData(overview, distribution) {
    const countByDimension = {}
    const statusGroups = (distribution && distribution.status) || []
    statusGroups.forEach((item) => {
        if (item && item.dimension != null) countByDimension[item.dimension] = item.deviceCategoryCount
    })
    const total = Number(overview && overview.total) || 0
    const onlineRate = total && overview.onlineCount != null ? formatShare(Number(overview.onlineCount) / total * 100) : ''
    const states = [
        { key: 'online', label: '在线', value: overview ? overview.onlineCount : null, count: countByDimension.online, color: '#22c7a5' },
        { key: 'offline', label: '离线', value: overview ? overview.offlineCount : null, count: countByDimension.offline, color: '#e94663' },
        { key: 'disabled', label: '停用', value: overview ? overview.disabledCount : null, count: countByDimension.disabled, color: '#f5a623' }
    ].map((item) => {
        const num = Number(item.value) || 0
        const percent = total ? formatShare(num / total * 100) : ''
        return {
            ...item,
            value: item.value == null ? '' : item.value,
            count: item.count == null ? '' : item.count,
            percent,
            width: total ? Number(percent) : 0
        }
    })
    const onlinePie = states
        .filter(item => item.value !== '')
        .map(item => ({ name: item.label, value: Number(item.value) || 0, color: item.color }))
    return { onlineRate, onlineStates: states, onlinePie }
}

// 设备分布（按区县）：dimension=区县代码（关联地区树取名称）；
// percent 为当前在线设备数占设备总数的比例，与在线状态统计保持一致。
export function buildDeviceDistribution(items, nameMap) {
    const list = items || []
    const max = Math.max(...list.map(item => Number(item.total) || 0), 1)
    return list.map(item => ({
        name: (nameMap && nameMap[item.dimension]) || item.dimension,
        value: item.total == null ? '' : item.total,
        percent: Number(item.total) > 0 && item.onlineCount != null ? formatShare(Number(item.onlineCount) / Number(item.total) * 100) : '',
        width: Math.round((Number(item.total) || 0) / max * 100)
    }))
}
