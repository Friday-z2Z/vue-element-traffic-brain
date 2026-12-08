export const groupOptions = [
    { label: '分时间', value: 'time' },
    { label: '分流量', value: 'flow' }
]

export const periodOptions = [
    { label: '年', value: 'year' },
    { label: '月', value: 'month' }
]

export const chartData = {
    time_year: {
        categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'],
        values: [820, 760, 740, 930, 830, 800, 990, 950],
        max: 1500,
        interval: 300
    },
    time_month: {
        categories: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
        values: [70, 66, 62, 68, 75, 82, 78, 74, 80, 86, 84, 79],
        max: 100,
        interval: 20
    },
    flow_year: {
        categories: ['国内航线', '国际航线', '港澳台航线'],
        values: [1180, 230, 90],
        max: 1500,
        interval: 300
    },
    flow_month: {
        categories: ['国内航线', '国际航线', '港澳台航线'],
        values: [96, 19, 8],
        max: 120,
        interval: 30
    }
}
