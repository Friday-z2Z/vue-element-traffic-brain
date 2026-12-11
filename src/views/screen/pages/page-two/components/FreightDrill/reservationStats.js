export function dailyReservations(items, date) {
    return (items || []).filter(item => item.recordDate === date)
}

export function reservationKpis(items, daily) {
    const count = statuses => daily.filter(item => statuses.includes(item.status)).length
    const total = items === null ? '-' : daily.length
    const arrived = items === null ? '-' : count(['arrived', 'completed'])
    const waiting = items === null ? '-' : count(['reserved'])
    const rate = typeof total === 'number' && total ? (arrived / total * 100).toFixed(1) + '%' : '-'
    return [
        { label: '当日预约', value: total, unit: ' 单' },
        { label: '已入场', value: arrived, unit: ' 单' },
        { label: '待入场', value: waiting, unit: ' 单' },
        { label: '预约履约率', value: rate, unit: '' }
    ]
}

export function reservationPeriods(daily) {
    const groups = {}
    daily.forEach(item => { if (item.slot) (groups[item.slot] || (groups[item.slot] = [])).push(item) })
    return Object.keys(groups).sort().map(slot => {
        const rows = groups[slot]
        const arrived = rows.filter(item => ['arrived', 'completed'].includes(item.status)).length
        const waits = rows.filter(item => item.waitingMinutes != null).map(item => Number(item.waitingMinutes))
        return [slot, rows.length, arrived, (arrived / rows.length * 100).toFixed(1) + '%', waits.length ? (waits.reduce((a, b) => a + b, 0) / waits.length).toFixed(1) + ' 分钟' : '-']
    })
}
