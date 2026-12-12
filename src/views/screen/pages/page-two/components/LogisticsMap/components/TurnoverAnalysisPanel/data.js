import turnoverTotal from '@/assets/page-two/turnover-total.png'
import turnoverWater from '@/assets/page-two/turnover-water.png'
import { toNum, hasValue } from '../../../../utils'

export const turnoverStats = [
    { key: 'total', label: '年周转总量', value: '-', unit: '亿吨公里', icon: turnoverTotal },
    { key: 'water', label: '水路占比', value: '-', unit: '%', icon: turnoverWater }
]

// 折线各系列的展示配置（数据由周转量分析接口的 series 回填）
export const turnoverSeriesConfig = [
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
    }
]

// 接口 series 结构：{ 年份: { road/water: 数量 } }，兼容早期中文键。
// 接口返回基础单位"吨公里"，图表纵轴口径为"亿吨公里"，回填时统一 ÷1e8。
export function buildTurnoverSeries(series = {}) {
    const years = Object.keys(series).sort()
    return {
        years,
        seriesConfig: turnoverSeriesConfig
            .map(config => ({
                ...config,
                data: years.map(year => {
                    const values = series[year] || {}
                    const value = hasValue(values[config.key]) ? values[config.key] : values[config.name]
                    return hasValue(value) ? toNum(value, null) / 1e8 : null
                })
            }))
            .filter(config => config.data.some(hasValue))
    }
}

// 纵轴上限按数据自适应：取整到 2000 亿吨公里的整数倍，保证 4 等分后步长规整
export function buildTurnoverAxisMax(seriesData) {
    const values = seriesData.reduce((result, item) => result.concat(item.data), [])
    const max = Math.max(...values, 2000)
    return Math.ceil(max / 2000) * 2000
}
