import truckIcon from '@/assets/page-two/freight-truck.png'
import waterIcon from '@/assets/page-two/freight-water.png'

export const volumeStats = [
    { key: 'total', label: '年货运总量', value: '10.92', unit: '亿吨', icon: truckIcon },
    { key: 'water', label: '水路占比', value: '64.3', unit: '%', icon: waterIcon }
]

export const volumeYears = ['2020', '2021', '2022', '2023', '2024']

export const volumeSeries = [
    {
        name: '公路',
        color: '#7c6cf5',
        area: ['rgba(124, 108, 245, 0.2)', 'rgba(124, 108, 245, 0.02)'],
        data: [20000, 5000, 4000, 29000, 11000]
    },
    {
        name: '水路',
        color: '#35c2a1',
        area: ['rgba(53, 194, 161, 0.2)', 'rgba(53, 194, 161, 0.02)'],
        data: [48000, 35000, 14000, 48000, 28000]
    },
    {
        name: '铁路',
        color: '#f0555f',
        area: ['rgba(240, 85, 95, 0.2)', 'rgba(240, 85, 95, 0.02)'],
        data: [59000, 54000, 46000, 51000, 53000]
    },
    {
        name: '航空',
        color: '#38c3d6',
        area: ['rgba(56, 195, 214, 0.2)', 'rgba(56, 195, 214, 0.02)'],
        data: [65000, 64000, 62000, 55000, 73000]
    }
]
