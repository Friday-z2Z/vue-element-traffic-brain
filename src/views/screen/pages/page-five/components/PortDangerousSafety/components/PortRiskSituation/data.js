import riskProtectionIcon from '@/assets/page-five/icon-risk-protection.png'
import dangerSourceIcon from '@/assets/page-five/icon-danger-source.png'
import dangerousTransportIcon from '@/assets/page-five/icon-dangerous-transport.png'
import warningAlertIcon from '@/assets/page-five/icon-warning-alert.png'

// 港口风险态势统计（危货企业来自 dangerousGoodsEnterpriseCount；今日预警来自预警列表计数）
export const riskStats = [
    { key: 'company', label: '重大风险企业', unit: '家', icon: riskProtectionIcon, tone: 'orange' },
    { key: 'source', label: '重大危险源', unit: '个', icon: dangerSourceIcon, tone: 'blue' },
    { key: 'transport', label: '危货企业', unit: '家', icon: dangerousTransportIcon, tone: 'light-blue' },
    { key: 'warning', label: '今日预警', unit: '条', icon: warningAlertIcon, tone: 'red' }
]
