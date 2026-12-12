import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import { getCurrentYear } from '@/views/screen/utils/date'

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

// 合计下拉口径；每个口径一组客运量（万/人次）与同比（%）
export const metricOptions = [
    { label: '合计', value: 'total' },
    { label: '轨道交通', value: 'rail' },
    { label: '城市公交', value: 'bus' },
    { label: '巡游出租车', value: 'taxi' }
]

export const trendData = {
    total: {
        volume: [13500, 13200, 16200, 15100, 16500, 17000, 17400, 16600, 15900, 14100, 15200, 17300],
        yoy: [3.1, 5.0, 7.4, 3.6, 6.5, 3.0, 5.9, 7.5, 4.1, 6.4, 3.5, 6.0]
    },
    rail: {
        volume: [3900, 3800, 4300, 4100, 4400, 4500, 4700, 4600, 4400, 4100, 4250, 4650],
        yoy: [2.8, 4.6, 6.8, 3.2, 5.9, 2.7, 5.4, 6.9, 3.8, 5.8, 3.2, 5.5]
    },
    bus: {
        volume: [4600, 4500, 5200, 4900, 5300, 5450, 5600, 5350, 5100, 4700, 4900, 5550],
        yoy: [3.4, 5.2, 7.6, 3.8, 6.7, 3.2, 6.1, 7.7, 4.3, 6.6, 3.7, 6.2]
    },
    taxi: {
        volume: [2800, 2700, 3100, 2950, 3200, 3300, 3400, 3250, 3100, 2850, 2950, 3350],
        yoy: [2.5, 4.2, 6.3, 2.9, 5.4, 2.4, 5.0, 6.4, 3.5, 5.3, 2.9, 5.0]
    }
}

// 年度趋势：以当前选中年份为终点，取近 5 年；年度客运量按月度高口径累计后按年系数缩放。
export function getAnnualTrendData(metric, endYear) {
    const source = trendData[metric] || trendData.total
    const baseTotal = source.volume.reduce((sum, value) => sum + value, 0)
    const end = Number(endYear) || Number(getCurrentYear())
    const years = Array.from({ length: 5 }, (_, index) => end - 4 + index)
    const factors = [0.82, 0.87, 0.91, 0.96, 1]
    const volume = factors.map(factor => Math.round(baseTotal * factor))
    const yoy = factors.map((factor, index) => {
        if (index === 0) return 2.4
        return Number(((factor / factors[index - 1] - 1) * 100).toFixed(1))
    })
    const max = Math.ceil(Math.max(...volume) * 1.12 / 1000) * 1000
    return {
        volume,
        yoy,
        categories: years.map(year => `${year}年`),
        max,
        interval: Math.ceil(max / 4 / 1000) * 1000
    }
}

const BAR_COLOR = '#2D93FA'

export function buildTrendOption(data) {
    const categories = data.categories || months
    const volumeMax = data.max || 17510
    const volumeInterval = data.interval || 5837
    const bar = bar3DSeries({
        name: '客运量',
        data: data.volume,
        color: BAR_COLOR,
        barWidth: 20,
        label: { color: '#1b3a63', formatter: value => Number(value) >= 10000 ? `${(Number(value) / 10000).toFixed(1)}万` : value }
    })
    const line = {
        name: '同比',
        type: 'line',
        yAxisIndex: 1,
        data: data.yoy,
        symbol: 'emptyCircle',
        symbolSize: 7,
        label: valueLabel({ color: '#f5a623', formatter: '{c}%' }),
        lineStyle: { color: '#f5a623', width: 2 },
        itemStyle: { color: '#f5a623', borderWidth: 2 },
        z: 5
    }
    return {
        animationDuration: 600,
        // data 仅用于合并两个同名的“客运量”系列
        legend: {
            left: 0,
            top: 0,
            itemWidth: 14,
            itemHeight: 8,
            itemGap: 12,
            textStyle: { fontSize: 11 },
            data: ['客运量', '同比']
        },
        grid: grid({ left: 4, right: 4, top: 32, bottom: 0 }),
        tooltip: tooltip({
            formatter: params => params.filter(item => ['客运量', '同比'].includes(item.seriesName))
                .map(item => {
                    const value = Array.isArray(item.value) ? item.value[2] : item.value
                    const text = value === null || value === undefined || value === '-' ? '-' : `${value}${item.seriesName === '同比' ? '%' : (data.unit || '人次')}`
                    return `${item.marker}${item.seriesName}：${text}`
                })
                .join('<br/>')
        }),
        xAxis: categoryAxis(categories, { axisLabel: axisLabel({ interval: 0 }) }),
        yAxis: [
            valueAxis({
                min: 0,
                max: volumeMax,
                interval: volumeInterval,
                axisLabel: axisLabel(),
                splitLine: splitLine()
            }),
            valueAxis({
                min: 0,
                max: data.yoyMax || 8,
                interval: data.yoyInterval || 2,
                axisLabel: axisLabel({ formatter: '{value}%' }),
                splitLine: { show: false }
            })
        ],
        series: [bar, line]
    }
}
