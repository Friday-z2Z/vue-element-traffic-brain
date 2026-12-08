import yearIcon from '@/assets/page-four/multimodal-year-icon.png'
import monthIcon from '@/assets/page-four/multimodal-month-icon.png'

export const metricOptions = [
    { label: '联运总量', value: 'volume' },
    { label: '占比分析', value: 'ratio' }
]

export const statsByMetric = {
    volume: [
        { label: '年多式联运总量', value: '15.6', unit: '万吨', change: '3.9%', icon: yearIcon },
        { label: '月多式联运总量', value: '1.10', unit: '万吨', change: '3.9%', icon: monthIcon }
    ],
    ratio: [
        { label: '铁水联运占比', value: '42.6', unit: '%', change: '3.9%', icon: yearIcon },
        { label: '公铁联运占比', value: '31.8', unit: '%', change: '3.9%', icon: monthIcon }
    ]
}
