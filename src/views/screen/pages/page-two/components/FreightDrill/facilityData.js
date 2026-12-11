import { getPortRecords } from '@/api/screen/freight'

export async function loadFacilityData(row, type) {
    if (!row.facilityId || !row.recordDate) return { profile: null, observations: [], boxes: [] }
    const end = new Date(row.recordDate + 'T00:00:00Z')
    if (Number.isNaN(end.getTime())) return { profile: null, observations: [], boxes: [] }
    const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 11, 1))
    const year = end.getUTCFullYear()
    end.setUTCDate(end.getUTCDate() + 1)
    const common = { facilityId: row.facilityId, dataVersion: row.dataVersion }
    const results = await Promise.allSettled([
        getPortRecords('/v1/freight/port/facility-profiles', { ...common, year, type }),
        getPortRecords('/v1/freight/port/facility-observations', { ...common, type, dateFrom: start.toISOString().slice(0, 10), dateTo: end.toISOString().slice(0, 10) }),
        type === 'yard' ? getPortRecords('/v1/freight/port/yard-box-statistics', { ...common, year }) : Promise.resolve({ records: [] })
    ])
    const records = index => results[index].status === 'fulfilled' ? results[index].value.records : []
    const profiles = records(0)
    return { profile: profiles.length === 1 ? profiles[0] : null, observations: records(1), boxes: records(2) }
}

export function displayValue(value) { return value == null || value === '' ? '-' : value }
export function rate(numerator, denominator) { return numerator != null && Number(denominator) > 0 ? (Number(numerator) / Number(denominator) * 100).toFixed(1) + '%' : '-' }
export function displayTime(value) {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })
}
