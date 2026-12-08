import yearIcon from '@/assets/page-four/air-cargo-year-icon.png'
import monthIcon from '@/assets/page-four/air-cargo-month-icon.png'
import tendayIcon from '@/assets/page-four/air-cargo-tenday-icon.png'

export const metricOptions = [
    { label: '货邮吞吐量', value: 'cargo' },
    { label: '旅客吞吐量', value: 'passenger' }
]

export const statsByMetric = {
    cargo: [
        { label: '年累计货邮吞吐量', value: '15.6', unit: '万吨', change: '3.9%', icon: yearIcon },
        { label: '月累计货邮吞吐量', value: '1.10', unit: '万吨', change: '3.9%', icon: monthIcon },
        { label: '旬累计货邮吞吐量', value: '0.40', unit: '万吨', change: '3.9%', icon: tendayIcon }
    ],
    passenger: [
        { label: '年累计旅客吞吐量', value: '1,250', unit: '万人次', change: '3.9%', icon: yearIcon },
        { label: '月累计旅客吞吐量', value: '108', unit: '万人次', change: '3.9%', icon: monthIcon },
        { label: '旬累计旅客吞吐量', value: '39', unit: '万人次', change: '3.9%', icon: tendayIcon }
    ]
}
