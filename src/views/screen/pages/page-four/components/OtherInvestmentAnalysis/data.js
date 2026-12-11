import investmentIcon from '@/assets/page-four/other-investment-icon.png'
import roadIcon from '@/assets/page-four/other-road-icon.png'
import projectIcon from '@/assets/page-four/other-project-icon.png'

export const PANEL_CODE = 'industry.other.a441bbf5ef'

export const COLORS = ['#2f6bff', '#ffa53d', '#20c997', '#7b68ee', '#4dd0c7']

export const stats = [
    { label: '投资额', value: '28.6', unit: '亿元', change: '3.9%', icon: investmentIcon },
    { label: '公路工程', value: '12.4', unit: '亿元', change: '3.9%', icon: roadIcon },
    { label: '在建项目', value: '86', unit: '个', change: '3.9%', icon: projectIcon }
]

// 月度总量、同比增速都落在月度当期记录上，同比读 yearOnYear。
// 计划完成按比率口径，年度趋势按年粒度，切换时重新请求。
export const viewOptions = [
    {
        label: '月度总量',
        value: 'month',
        timeGrain: 'month',
        aggregationKind: 'period',
        field: 'value',
        seriesName: '投资额',
        percent: false,
        withYear: true
    },
    {
        label: '同比增速',
        value: 'yoy',
        timeGrain: 'month',
        aggregationKind: 'period',
        field: 'yearOnYear',
        seriesName: '同比增速',
        percent: true,
        withYear: true
    },
    {
        label: '计划完成',
        value: 'plan',
        timeGrain: 'year',
        aggregationKind: 'rate',
        field: 'value',
        seriesName: '计划完成',
        percent: true,
        withYear: true
    },
    {
        label: '年度趋势',
        value: 'year',
        timeGrain: 'year',
        aggregationKind: 'period',
        field: 'value',
        seriesName: '投资额',
        percent: false,
        withYear: false
    }
]
