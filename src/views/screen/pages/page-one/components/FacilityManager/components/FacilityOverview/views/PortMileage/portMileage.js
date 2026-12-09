// 港航 - 里程视图数据映射
// 接口 GET /v1/link/facilities/mileage?domain=port
import { channelGradeLabel, formatShare, chartColors } from '../../constants'

const gradeOrder = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7 }

// 水路港航里程概览：三级及以上 = 技术等级 I~III 里程之和，四级及以下 = 其余
export function buildPortOverview(overview, gradeItems) {
    const length = overview && overview.length != null ? overview.length : ''
    const upper = (gradeItems || [])
        .filter(item => (gradeOrder[item.dimension] || 99) <= 3)
        .reduce((sum, item) => sum + (Number(item.length) || 0), 0)
    const lower = (gradeItems || [])
        .filter(item => (gradeOrder[item.dimension] || 99) > 3)
        .reduce((sum, item) => sum + (Number(item.length) || 0), 0)
    const hasGrades = (gradeItems || []).length > 0
    return [
        { key: 'total', value: length, unit: 'km', label: '航道总里程' },
        { key: 'upper', value: hasGrades ? upper : '', unit: 'km', label: '三级及以上' },
        { key: 'lower', value: hasGrades ? lower : '', unit: 'km', label: '四级及以下' }
    ]
}

// 航道等级里程分布
export function buildChannelGrades(items) {
    return (items || []).map((item, index) => ({
        name: channelGradeLabel(item.dimension),
        value: Number(item.length) || 0,
        percent: formatShare(item.shares && item.shares.length),
        color: chartColors[index % chartColors.length]
    }))
}

// 行政区划里程分布 TOP5（dimension 为地区编码，名称按地区字典匹配）
export function buildPortTop5(items, nameMap) {
    const list = (items || [])
        .slice()
        .sort((a, b) => (Number(b.length) || 0) - (Number(a.length) || 0))
        .slice(0, 5)
    const max = Math.max(...list.map(item => Number(item.length) || 0), 1)
    const tones = ['orange', 'gray', 'coral', 'blue', 'blue']
    return list.map((item, index) => ({
        name: (nameMap && nameMap[item.dimension]) || item.dimension,
        value: Number(item.length) || 0,
        width: Math.round((Number(item.length) || 0) / max * 100),
        tone: tones[index] || 'blue'
    }))
}
