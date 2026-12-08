export const groupOptions = [
    { label: '分时间', value: 'time' },
    { label: '分类型', value: 'type' }
]

export const periodOptions = [
    { label: '年', value: 'year' },
    { label: '月', value: 'month' }
]

export const chartData = {
    time_year: {
        categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'],
        values: [9, 13, 17, 14, 9, 9, 9, 9],
        max: 25,
        interval: 5
    },
    time_month: {
        categories: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
        values: [0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.4, 1.2, 1.1],
        max: 2,
        interval: 0.5
    },
    type_year: {
        categories: ['邮件', '快件', '普通货物', '其他'],
        values: [4, 7, 9, 3],
        max: 10,
        interval: 2
    },
    type_month: {
        categories: ['邮件', '快件', '普通货物', '其他'],
        values: [0.3, 0.5, 0.7, 0.2],
        max: 1,
        interval: 0.2
    }
}
