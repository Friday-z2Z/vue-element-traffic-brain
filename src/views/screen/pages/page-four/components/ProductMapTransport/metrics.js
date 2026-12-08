import { coreBusinessMetrics } from '../CoreBusinessMetrics/data'

// 按系数派生各运输方式的示例指标数据；后续接入真实数据时直接替换此处即可。
const derive = (ratios, changes = {}) => coreBusinessMetrics.map((item, index) => ({
    ...item,
    value: formatValue(item.value, ratios[index]),
    change: changes[item.key] || item.change,
    tone: (changes[item.key] || item.change).startsWith('-') ? 'down' : 'up'
}))

const formatValue = (value, ratio) => {
    const num = Number(String(value).replace(/,/g, ''))
    if (isNaN(num)) return value
    const scaled = num * ratio
    const decimals = String(value).includes('.') ? (String(value).split('.')[1] || '').length : 0
    return scaled.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    })
}

export const transportMetrics = {
    rail: derive([0.42, 0.38, 0.45, 0.4, 0.35, 0.88], { count: '+8.6%', income: '+5.1%', rate: '-0.5pt' }),
    road: derive([0.78, 0.72, 0.8, 0.75, 0.68, 0.92], { count: '+10.2%', income: '+6.4%', rate: '-0.3pt' }),
    water: derive([0.16, 0.28, 0.2, 0.3, 0.22, 1.04], { count: '+3.1%', income: '+9.2%', rate: '+0.6pt' }),
    air: derive([0.09, 0.18, 0.12, 0.22, 0.15, 1.12], { count: '+12.5%', income: '+11.3%', rate: '+1.2pt' }),
    pipeline: derive([0.05, 0.14, 0.04, 0.16, 0.1, 1.2], { count: '+2.0%', income: '+4.8%', rate: '+0.9pt' }),
    multimodal: derive([0.12, 0.2, 0.16, 0.24, 0.18, 0.96], { count: '+7.4%', income: '+6.9%', rate: '-0.2pt' }),
    storage: derive([0.3, 0.35, 0.28, 0.38, 0.32, 0.9], { count: '+5.6%', income: '+3.8%', rate: '-0.6pt' }),
    postal: derive([0.22, 0.24, 0.3, 0.26, 0.2, 0.86], { count: '+6.1%', income: '+2.7%', rate: '-0.4pt' }),
    other: derive([0.08, 0.1, 0.09, 0.11, 0.07, 0.82], { count: '+1.8%', income: '+1.2%', rate: '-0.1pt' })
}
