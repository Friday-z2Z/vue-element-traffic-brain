/**
 * 靶向处置 · 企业预警问题清单
 *
 * 与「企业风险预警」同源：一条预警 = 一条待处置问题，
 * 后续接接口时把 disposalRows 换成接口返回即可（字段保持一致）。
 */
import { riskRows, riskTypeMap } from '../RiskWarningPanel/data'

const problemOf = (row) => {
    if (row.type === 'qual') {
        return row.days < 0 ? `${row.cert}已过期` : `${row.cert}即将到期`
    }
    if (row.type === 'red') {
        return `${row.codeName}红码未转码`
    }
    const first = (row.penaltyRecords || [])[0]
    return first ? first.desc : '行政处罚累计超限'
}

const issuesOf = (row) => {
    if (row.type === 'punish') return row.monthCount
    return 1
}

export const disposalRows = riskRows.map(row => ({
    id: row.id,
    name: row.name,
    typeKey: row.type,
    typeLabel: riskTypeMap[row.type].label,
    typeColor: riskTypeMap[row.type].color,
    issues: issuesOf(row),
    problem: problemOf(row),
    district: row.district,
    unit: row.unit,
    status: row.status,
    // 以下字段供「查看画像」抽屉使用：与风险预警同源，接口返回时一并带上即可
    title: row.title,
    time: row.time,
    level: row.level,
    creditCode: row.creditCode,
    bizName: row.bizName,
    bizFull: row.bizFull,
    records: row.records || [],
    profile: row.profile || null,
    cert: row.cert,
    validTo: row.validTo,
    dwell: row.dwell,
    monthCount: row.monthCount
}))

export const disposalStatusOptions = [
    { key: 'all', label: '全部' },
    { key: '待核查', label: '待核查' },
    { key: '已派单', label: '已派单' },
    { key: '处理中', label: '处理中' },
    { key: '已办结', label: '已办结' }
]

export const disposalStatsOf = (rows) => [
    { key: 'enterprise', label: '清单企业', value: new Set(rows.map(row => row.name)).size, unit: '家' },
    { key: 'issue', label: '问题事项', value: rows.length, unit: '项' },
    { key: 'pending', label: '待核查', value: rows.filter(row => row.status === '待核查').length, unit: '条' },
    { key: 'dispatched', label: '已派单', value: rows.filter(row => row.status === '已派单').length, unit: '条' },
    { key: 'done', label: '已办结', value: rows.filter(row => row.status === '已办结').length, unit: '条' }
]
