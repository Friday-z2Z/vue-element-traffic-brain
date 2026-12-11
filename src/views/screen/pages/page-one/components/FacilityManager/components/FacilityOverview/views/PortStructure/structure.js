// 港航 - 重点结构物视图数据映射
// 接口 GET /v1/link/port-structures/overview、GET /v1/link/ship-locks、GET /v1/link/waiting-areas
import { structureStatusLabels } from '../../constants'

const pick = value => (value == null ? '' : value)

// 船闸与待泊区概览：船闸数取 locks.overview.lockCount（缺失回退 total）
export function buildStructureOverview(locks, waitingAreas) {
    const locksOverview = (locks && locks.dataState !== 'NO_DATA' && locks.overview) || {}
    const waitingOverview = (waitingAreas && waitingAreas.dataState !== 'NO_DATA' && waitingAreas.overview) || {}
    return [
        {
            key: 'lock',
            value: locksOverview.lockCount != null ? locksOverview.lockCount : pick(locksOverview.total),
            unit: '座',
            label: '船闸'
        },
        { key: 'area', value: pick(waitingOverview.total), unit: '处', label: '待泊区', tone: 'red' },
        { key: 'berth', value: pick(waitingOverview.berthCount), unit: '个', label: '待泊泊位', tone: 'red' },
        { key: 'pass', value: pick(locksOverview.passedShips), unit: '艘次', label: '过闸船舶' }
    ]
}

// 船闸运行情况：列表接口仅有名称/所属区县/状态/过闸船舶数/船闸数/有效容量，
// 等级/闸室尺度/建成年份/最近检修接口未提供，置空
export function buildShipLocks(list) {
    return (list || []).map((item) => ({
        code: item.recordCode || item.id,
        name: item.name || '',
        grade: '',
        status: structureStatusLabels[item.status] || item.status || '',
        location: item.regionName || '',
        chamber: '',
        builtYear: '',
        lastRepair: ''
    }))
}

// 待泊区·区县分布：按 regionName 汇总处数与泊位数
export function buildBerthAreas(list) {
    const groups = {}
    ;(list || []).forEach((item) => {
        const name = item.regionName || '未知'
        if (!groups[name]) groups[name] = { count: 0, berths: 0 }
        groups[name].count += 1
        groups[name].berths += Number(item.berthCount) || 0
    })
    const entries = Object.entries(groups)
    const total = entries.reduce((sum, [, group]) => sum + group.count, 0) || 1
    const colors = ['#2b7cf3', '#22c7a5', '#f7a23c', '#8d7bf0', '#35b8c4', '#e94663']
    return entries.map(([name, group], index) => ({
        name,
        detail: `${group.count}处 ${group.berths}个泊位`,
        value: group.count,
        percent: String(Math.round(group.count / total * 100)),
        color: colors[index % colors.length]
    }))
}
