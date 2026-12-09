export const metricOptions = [
    { label: '快递业务量', value: 'express' },
    { label: '邮政业务量', value: 'postal' }
]

export const dataByMetric = {
    express: {
        total: '14,240',
        unit: '万件',
        centerLabel: '2024年快递量',
        pie: [
            { name: '同城', percent: 39, color: '#f04867' },
            { name: '国际及港澳台', percent: 34, color: '#12b886' },
            { name: '异地', percent: 27, color: '#2f6bff' }
        ],
        years: ['2020', '2021', '2022', '2023', '2024', '2025', '2026'],
        bars: [8000, 7500, 11200, 6300, 4200, 6900, 5800],
        max: 16000,
        interval: 4000
    },
    postal: {
        total: '3,680',
        unit: '万件',
        centerLabel: '2024年邮政量',
        pie: [
            { name: '同城', percent: 34, color: '#f04867' },
            { name: '国际及港澳台', percent: 33, color: '#12b886' },
            { name: '异地', percent: 33, color: '#2f6bff' }
        ],
        years: ['2020', '2021', '2022', '2023', '2024', '2025', '2026'],
        bars: [2600, 2900, 3200, 3600, 3900, 4200, 4600],
        max: 8000,
        interval: 2000
    }
}
