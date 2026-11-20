// 客运量总览：周期选项、表格列与模拟数据（7 月为设计稿给定值）
// 周期选项：字段名与 ScreenSegmenter 默认 optionConfig（label / value）一致
export const periodOptions = [
    { label: '月度', value: 'month' },
    { label: '年度', value: 'year' }
]

export const monthOptions = Array.from({ length: 12 }, (_, index) => ({
    label: `${index + 1}月`,
    value: String(index + 1)
}))

export const yearOptions = [
    { label: '2026年', value: '2026' },
    { label: '2025年', value: '2025' }
]

export const overviewColumns = [
    { label: '交通方式', key: 'name', width: '40%' },
    { label: '客运量(万人次)', key: 'volume', flex: 1 },
    { label: '车次(万次)', key: 'trips', flex: 1 },
    { label: '里程(万公里)', key: 'mileage', flex: 1 }
]

const baseRows = [
    { name: '轨道交通', dot: '#1a1a24', volume: 4210, trips: 21.6, mileage: 386 },
    { name: '城市公交', dot: '#2b7bff', volume: 4720, trips: 68.4, mileage: 1020 },
    { name: '巡游出租车', dot: '#3cb878', volume: 648, trips: 38.2, mileage: 608 },
    { name: '网约出租车', dot: '#f28c28', volume: 3000, trips: 152, mileage: 1962 },
    { name: '两客车', dot: '#17b5bf', volume: 1930, trips: 32.5, mileage: 1420 },
    { name: '互联网租赁自行车(电动车)', dot: '#7b5cd6', volume: 1310, trips: 1240, mileage: 412 },
    { name: '客运船舶', dot: '#a9c8f5', volume: 100, trips: 0.4, mileage: 1 }
]

const baseSummary = { volume: 52.66, mileage: 5809 }
// 各月相对 7 月的波动系数，7 月为 1（与设计稿一致）
const monthFactors = [0.86, 0.82, 0.9, 0.94, 0.97, 1.02, 1, 1.05, 1.03, 1.08, 0.98, 0.92]

const formatInt = value => Math.round(value).toLocaleString('en-US')
const formatDecimal = value => value.toFixed(1)

/**
 * 按周期与选中值计算总览数据。月度 7 月数据与设计稿完全一致，
 * 其余月份/年份用系数做轻量派生，保证切换时数值联动。
 */
export function getPassengerOverviewData(period, value) {
    if (period === 'year') {
        const factor = value === '2025' ? 0.91 : 1
        return {
            summary: {
                volume: (baseSummary.volume * 12 * factor).toFixed(2),
                mileage: formatInt(baseSummary.mileage * 12 * factor)
            },
            rows: baseRows.map(row => ({
                ...row,
                volume: formatInt(row.volume * 12 * factor),
                trips: formatDecimal(row.trips * 12 * factor),
                mileage: formatInt(row.mileage * 12 * factor)
            }))
        }
    }
    const index = Math.max(0, Math.min(11, Number(value || 7) - 1))
    const factor = monthFactors[index]
    return {
        summary: {
            volume: (baseSummary.volume * factor).toFixed(2),
            mileage: formatInt(baseSummary.mileage * factor)
        },
        rows: baseRows.map(row => ({
            ...row,
            volume: formatInt(row.volume * factor),
            trips: formatDecimal(row.trips * factor),
            mileage: formatInt(row.mileage * factor)
        }))
    }
}
