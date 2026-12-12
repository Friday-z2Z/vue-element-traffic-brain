import truckIcon from '@/assets/page-two/freight-truck.png'
import waterIcon from '@/assets/page-two/freight-water.png'
import { toNum, hasValue } from '../../../../utils'

// 统计卡初始占位：无数据展示 '-'，接口返回后回填
export const volumeStats = [
    { key: 'total', label: '年货运总量', value: '-', unit: '亿吨', icon: truckIcon },
    { key: 'water', label: '水路占比', value: '-', unit: '%', icon: waterIcon }
]

// 折线各系列的展示配置（数据由货运量分析接口的 series 回填）
export const volumeSeriesConfig = [
    {
        key: 'road',
        name: '公路',
        color: '#7c6cf5',
        area: ['rgba(124, 108, 245, 0.2)', 'rgba(124, 108, 245, 0.02)']
    },
    {
        key: 'water',
        name: '水路',
        color: '#35c2a1',
        area: ['rgba(53, 194, 161, 0.2)', 'rgba(53, 194, 161, 0.02)']
    },
    {
        key: 'rail',
        name: '铁路',
        color: '#f0555f',
        area: ['rgba(240, 85, 95, 0.2)', 'rgba(240, 85, 95, 0.02)']
    },
    {
        key: 'air',
        name: '航空',
        color: '#38c3d6',
        area: ['rgba(56, 195, 214, 0.2)', 'rgba(56, 195, 214, 0.02)']
    }
]

// 接口 series 结构：{ 年份: { road/water/rail/air: 数量 } }，兼容早期中文键。
// 接口返回基础单位"吨"，图表纵轴口径为"万吨"，回填时统一 ÷1e4。
export function buildVolumeSeries(series = {}) {
    const years = Object.keys(series).sort()
    return {
        years,
        seriesConfig: volumeSeriesConfig
            .map(config => ({
                ...config,
                data: years.map(year => {
                    const values = series[year] || {}
                    const value = hasValue(values[config.key]) ? values[config.key] : values[config.name]
                    return hasValue(value) ? toNum(value, null) / 1e4 : null
                })
            }))
            .filter(config => config.data.some(hasValue))
    }
}

// 纵轴上限按数据自适应：取整到 8000 万吨的整数倍，保证 8 等分后步长为整千
export function buildVolumeAxisMax(seriesData) {
    const values = seriesData.reduce((result, item) => result.concat(item.data), [])
    const max = Math.max(...values, 8000)
    return Math.ceil(max / 8000) * 8000
}
