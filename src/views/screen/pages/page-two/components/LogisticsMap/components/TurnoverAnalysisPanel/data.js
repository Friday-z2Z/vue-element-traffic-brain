import turnoverTotal from '@/assets/page-two/turnover-total.png'
import turnoverWater from '@/assets/page-two/turnover-water.png'
import { toNum } from '../../../../utils'

export const turnoverStats = [
    { key: 'total', label: '年周转总量', value: '0', unit: '亿吨公里', icon: turnoverTotal },
    { key: 'water', label: '水路占比', value: '0', unit: '%', icon: turnoverWater }
]

// 折线各系列的展示配置（数据由周转量分析接口的 series 回填）
export const turnoverSeriesConfig = [
    {
        name: '公路',
        color: '#7c6cf5',
        area: ['rgba(124, 108, 245, 0.2)', 'rgba(124, 108, 245, 0.02)']
    },
    {
        name: '水路',
        color: '#35c2a1',
        area: ['rgba(53, 194, 161, 0.2)', 'rgba(53, 194, 161, 0.02)']
    }
]

// 接口 series 结构：{ 年份: { 运输方式名称: 数量 } }
// TODO 运输方式 key 与系列名称的映射需字典确认；当前按系列名直取，取不到的系列不渲染
export function buildTurnoverSeries(series = {}) {
    const years = Object.keys(series).sort()
    return {
        years,
        seriesConfig: turnoverSeriesConfig
            .map(config => ({
                ...config,
                data: years.map(year => toNum(series[year] && series[year][config.name]))
            }))
            .filter(config => years.some(year => toNum(series[year] && series[year][config.name]) > 0))
    }
}

// 纵轴上限按数据自适应（步长取整到千）
export function buildTurnoverAxisMax(seriesData) {
    const values = seriesData.reduce((result, item) => result.concat(item.data), [])
    const max = Math.max(...values, 2000)
    return Math.ceil(max / 2000) * 2000
}
