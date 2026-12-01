// 城际客运总览：公铁水民航分项数据（合计 40130 人次 = 40.130 万/人次）
const modes = [
    { name: '公路', value: 22140, color: '#2B7BEA', yoy: 3.2 },
    { name: '铁路', value: 12080, color: '#1E5BB8', yoy: 7.6 },
    { name: '水路', value: 3610, color: '#57B0F5', yoy: 5.1 },
    { name: '民航', value: 2300, color: '#9CCBF7', yoy: 9.8 }
]

const factor = { 2026: 1, 2025: 0.92 }

export function getIntercityData(year = '2026') {
    const f = factor[year] || 1
    const rows = modes.map(item => ({
        ...item,
        value: Math.round(item.value * f),
        yoy: Number((item.yoy * f).toFixed(1))
    }))
    const total = rows.reduce((sum, item) => sum + item.value, 0)
    return {
        // 统计卡：公铁水民航客运量（万/人次，保留三位小数）
        totalWan: (total / 1000).toFixed(3),
        totalYoy: 4.8,
        rows: rows.map(item => ({
            ...item,
            percent: total ? ((item.value / total) * 100).toFixed(1) : '0.0'
        }))
    }
}
