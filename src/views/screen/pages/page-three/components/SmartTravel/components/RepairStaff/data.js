export const staffTrend = [38, 20, 20, 62, 40, 82, 55]

export const staffTypes = [
    { name: '负责人', value: 100, unit: '人', color: '#117BF4' },
    { name: '维修员', value: 58, unit: '人', color: '#22C7A5' },
    { name: '业务员', value: 24, unit: '人', color: '#F5A623' },
    { name: '其他人员', value: 15, unit: '人', color: '#EF4F6D' }
]

export const staffMonthOptions = Array.from({ length: 12 }, (_, index) => ({
    label: `${index + 1}月`,
    value: String(index + 1)
}))
