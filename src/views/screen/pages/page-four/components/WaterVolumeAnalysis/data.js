export const months = [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
]

export const stats = [
    { label: '水路货运量', value: '4,286', unit: '万吨', change: '3.9%' },
    { label: '水路运输周转量', value: '6,842', unit: '万吨公里', change: '3.9%' },
    { label: '集装箱吞吐量', value: '3,724', unit: '万标箱', change: '3.9%' },
    { label: '港口货物吞吐量', value: '136,000', unit: '万吨', change: '3.9%' }
]

export const seriesByMetric = {
    volume: [
        {
            name: '货运量',
            color: '#2bb79a',
            area: 'rgba(43, 183, 154, 0.16)',
            data: [50, 55, 61, 68, 76, 84, 93, 103, 115, 126, 138, 150]
        },
        {
            name: '集装箱吞吐量',
            color: '#2f6bff',
            area: 'rgba(47, 107, 255, 0.13)',
            data: [18, 21, 25, 29, 34, 39, 44, 50, 57, 63, 69, 76]
        }
    ],
    turnover: [
        {
            name: '周转量',
            color: '#2bb79a',
            area: 'rgba(43, 183, 154, 0.16)',
            data: [58, 64, 72, 80, 89, 99, 110, 121, 134, 147, 160, 174]
        },
        {
            name: '集装箱周转量',
            color: '#2f6bff',
            area: 'rgba(47, 107, 255, 0.13)',
            data: [24, 28, 33, 38, 44, 50, 56, 63, 70, 77, 84, 92]
        }
    ]
}
