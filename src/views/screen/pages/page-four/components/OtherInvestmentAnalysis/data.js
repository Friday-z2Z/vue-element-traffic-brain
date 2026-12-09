import investmentIcon from '@/assets/page-four/other-investment-icon.png'
import roadIcon from '@/assets/page-four/other-road-icon.png'
import projectIcon from '@/assets/page-four/other-project-icon.png'

export const stats = [
    { label: '投资额', value: '28.6', unit: '亿元', change: '3.9%', icon: investmentIcon },
    { label: '公路工程', value: '12.4', unit: '亿元', change: '3.9%', icon: roadIcon },
    { label: '在建项目', value: '86', unit: '个', change: '3.9%', icon: projectIcon }
]

export const districts = ['鄞州', '海曙', '北仑', '慈溪', '余姚', '其他']

export const segments = [
    { name: '公路工程', color: '#2f6bff', data: [18, 14, 20, 14, 8, 15] },
    { name: '和谐道路', color: '#ffa53d', data: [17, 10, 15, 10, 6, 12] },
    { name: '环境治理', color: '#20c997', data: [18, 13, 15, 13, 8, 15] },
    { name: '养护工程', color: '#7b68ee', data: [23, 21, 20, 18, 10, 24] },
    { name: '其他', color: '#4dd0c7', data: [21, 21, 20, 18, 14, 20] }
]
