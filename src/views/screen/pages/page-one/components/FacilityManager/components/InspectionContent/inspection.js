// 巡检养护视图：页签配置 + 接口数据映射
// 接口：GET /v1/link/maintenance/overview（含 roadAssessments / bridgePlans 嵌套统计）、GET /v1/link/bridge-plans

export const roadTypes = [
    { label: '高速公路', value: 'expressway' },
    { label: '普通国省道', value: 'national' },
    { label: '农村公路', value: 'rural' }
]

const pick = value => (value == null ? '' : value)

// 路况技术指标：PQI/PCI/RQI 取 maintenance.overview；同比趋势取 yearOnYear（同比百分比）
const indicatorMeta = [
    { key: 'pqi', code: 'PQI', name: '路面使用性能指数', accent: '#2b7cf3' },
    { key: 'pci', code: 'PCI', name: '路面损坏状况指数', accent: '#12b886' },
    { key: 'rqi', code: 'RQI', name: '路面行驶质量指数', accent: '#8b5cf6' }
]

export function buildIndicators(overview, yearOnYear) {
    return indicatorMeta.map((meta) => {
        const yoy = yearOnYear ? Number(yearOnYear[meta.key]) : NaN
        return {
            ...meta,
            value: pick(overview && overview[meta.key]),
            change: Number.isFinite(yoy) ? String(Math.abs(yoy)) : '',
            trend: Number.isFinite(yoy) && yoy < 0 ? 'down' : 'up'
        }
    })
}

// 道路优良率：roadAssessments.overview.goodRate（%）；同比 = goodRateChangePoints（百分点）
export function buildExcellence(roadAssessments) {
    const overview = (roadAssessments && roadAssessments.overview) || {}
    const change = roadAssessments ? Number(roadAssessments.goodRateChangePoints) : NaN
    const yoy = Number.isFinite(change)
        ? `${change >= 0 ? '↑' : '↓'} ${change >= 0 ? '+' : '-'}${Math.abs(change)}个百分点`
        : ''
    return { value: pick(overview.goodRate), yoy }
}

// 桥梁检测统计：bridgePlans.overview（应检/已检/完成率）
export function buildBridgeStats(bridgePlans) {
    const overview = (bridgePlans && bridgePlans.overview) || {}
    return [
        { key: 'self', label: '应检', value: pick(overview.plannedBridges), unit: '座', theme: 'orange' },
        { key: 'done', label: '已检', value: pick(overview.completedBridges), unit: '座', theme: 'blue' },
        { key: 'rate', label: '完成率', value: pick(overview.completionRate), unit: '%', theme: 'cyan' }
    ]
}

// 桥梁检测列表：GET /v1/link/bridge-plans（按 roadType 过滤）
// 路线名称接口无对应字段，置空
export function buildBridgeRows(list) {
    return (list || []).map((item, index) => ({
        no: index + 1,
        route: '',
        bridge: item.name || '',
        type: item.inspectionType || '',
        status: item.completed === 'yes' ? '已完成' : (item.completed === 'no' ? '未完成' : '')
    }))
}
