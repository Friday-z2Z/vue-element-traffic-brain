import truckIcon from '@/assets/page-two/freight-truck.png'
import waterIcon from '@/assets/page-two/freight-water.png'
import { toNum } from '../../../../utils'

// 统计卡初始占位：无数据展示 '-'，接口返回后回填
export const volumeStats = [
    { key: 'total', label: '年货运总量', value: '-', unit: '亿吨', icon: truckIcon },
    { key: 'water', label: '水路占比', value: '-', unit: '%', icon: waterIcon }
]

// 折线各系列的展示配置（数据由货运量分析接口的 series 回填）
export const volumeSeriesConfig = [
    {
        name: '公路',
        color: '#7c6cf5',
        area: ['rgba(124, 108, 245, 0.2)', 'rgba(124, 108, 245, 0.02)']
    },
    {
        name: '水路',
        color: '#35c2a1',
        area: ['rgba(53, 194, 161, 0.2)', 'rgba(53, 194, 161, 0.02)']
    },
    {
        name: '铁路',
        color: '#f0555f',
        area: ['rgba(240, 85, 95, 0.2)', 'rgba(240, 85, 95, 0.02)']
    },
    {
        name: '航空',
        color: '#38c3d6',
        area: ['rgba(56, 195, 214, 0.2)', 'rgba(56, 195, 214, 0.02)']
    }
]

// 接口 series 结构：{ 年份: { 运输方式名称: 数量 } }
// TODO 运输方式 key 与系列名称的映射需字典确认；当前按系列名直取，取不到的系列不渲染
export function buildVolumeSeries(series = {}) {
    const years = Object.keys(series).sort()
    return {
        years,
        seriesConfig: volumeSeriesConfig
            .map(config => ({
                ...config,
                data: years.map(year => toNum(series[year] && series[year][config.name]))
            }))
            .filter(config => years.some(year => toNum(series[year] && series[year][config.name]) > 0))
    }
}

// 纵轴上限按数据自适应（步长取整到万）
export function buildVolumeAxisMax(seriesData) {
    const values = seriesData.reduce((result, item) => result.concat(item.data), [])
    const max = Math.max(...values, 10000)
    return Math.ceil(max / 10000) * 10000
}
