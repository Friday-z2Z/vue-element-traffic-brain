export const periodOptions = [
    { label: '年', value: 'year' },
    { label: '月', value: 'month' }
]

export const chartData = {
    year: {
        names: ['2020', '2021', '2022', '2023', '2024', '2025', '2026'],
        series: [
            {
                name: '海铁联运量',
                color: '#2f6bff',
                topColor: '#2f6bff',
                data: [36, 29, 34, 21, 15, 41, 12]
            },
            {
                name: '江海河联运量',
                color: '#8dbcf7',
                topColor: '#8dbcf7',
                data: [22, 31, 21, 23, 22, 46, 16]
            }
        ]
    },
    month: {
        names: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
        series: [
            {
                name: '海铁联运量',
                color: '#2f6bff',
                topColor: '#2f6bff',
                data: [3.0, 3.2, 3.1, 3.4, 3.6, 3.5, 3.8, 3.7, 4.0, 4.2, 4.1, 4.4]
            },
            {
                name: '江海河联运量',
                color: '#8dbcf7',
                topColor: '#8dbcf7',
                data: [1.8, 2.0, 2.1, 2.3, 2.5, 2.4, 2.7, 2.6, 2.9, 3.0, 2.8, 3.1]
            }
        ]
    }
}
