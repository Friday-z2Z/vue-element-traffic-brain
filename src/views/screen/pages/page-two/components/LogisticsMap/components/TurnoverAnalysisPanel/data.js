import turnoverTotal from '@/assets/page-two/turnover-total.png'
import turnoverWater from '@/assets/page-two/turnover-water.png'

export const turnoverStats = [
    { key: 'total', label: '年周转总量', value: '10,988', unit: '亿吨公里', icon: turnoverTotal },
    { key: 'water', label: '水路占比', value: '94.8', unit: '%', icon: turnoverWater }
]

export const turnoverYears = ['2020', '2021', '2022', '2023', '2024']

export const turnoverSeries = [
    {
        name: '公路',
        color: '#7c6cf5',
        area: ['rgba(124, 108, 245, 0.2)', 'rgba(124, 108, 245, 0.02)'],
        data: [3000, 500, 300, 4200, 1200]
    },
    {
        name: '水路',
        color: '#35c2a1',
        area: ['rgba(53, 194, 161, 0.2)', 'rgba(53, 194, 161, 0.02)'],
        data: [6700, 4800, 700, 7600, 4200]
    }
]
