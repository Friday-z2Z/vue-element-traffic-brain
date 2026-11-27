import riskProtectionIcon from '@/assets/page-five/icon-risk-protection.png'
import dangerSourceIcon from '@/assets/page-five/icon-danger-source.png'
import dangerousTransportIcon from '@/assets/page-five/icon-dangerous-transport.png'
import warningAlertIcon from '@/assets/page-five/icon-warning-alert.png'

export const riskStats = [
    { key: 'company', label: '重大风险企业', value: 9, unit: '家', icon: riskProtectionIcon, tone: 'orange' },
    { key: 'source', label: '重大危险源', value: 449, unit: '个', icon: dangerSourceIcon, tone: 'blue' },
    { key: 'transport', label: '危货企业', value: 18, unit: '家', icon: dangerousTransportIcon, tone: 'light-blue' },
    { key: 'warning', label: '今日预警', value: 23, unit: '条', icon: warningAlertIcon, tone: 'red' }
]

export const riskTypes = [
    { key: 'tank', name: '储罐罐区', value: 25, percent: 28, color: '#2f7ef5' },
    { key: 'fall', name: '高处坠落', value: 13, percent: 15, color: '#18b57a' },
    { key: 'yard', name: '集装箱堆场', value: 9, percent: 10, color: '#8bb8ff' },
    { key: 'warehouse', name: '危险品仓库', value: 6, percent: 7, color: '#ff9f2e' },
    { key: 'other', name: '其他', value: 36, percent: 40, color: '#f5483b' }
]
