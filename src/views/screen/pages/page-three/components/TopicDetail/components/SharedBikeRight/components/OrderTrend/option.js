import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const dates = ['08.01', '08.02', '08.03', '08.04', '08.05', '08.06', '08.07']
const bike = [95, 80, 88, 90, 100, 105, 108]
const electric = [78, 90, 102, 88, 85, 106, 100]

const lineSeries = (name, data, color, lighterColor) => ({
    name,
    type: 'line',
    smooth: true,
    symbol: 'emptyCircle',
    symbolSize: 6,
    data,
    lineStyle: { color, width: 2.5 },
    itemStyle: { color, borderWidth: 2 },
    areaStyle: {
        color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
                { offset: 0, color: lighterColor },
                { offset: 1, color: 'rgba(255,255,255,0)' }
            ]
        }
    },
    z: 3
})

const SERIES = {
    bike: { name: '单车', data: bike, color: '#2D7CFF', fill: 'rgba(45,124,255,0.28)' },
    electric: { name: '电单车', data: electric, color: '#8DB8F5', fill: 'rgba(141,184,245,0.22)' }
}

const visibleKeys = activeType => activeType === 'total'
    ? ['bike', 'electric']
    : [activeType].filter(key => SERIES[key])

export function buildOrderTrendOption(activeType = 'total') {
    const keys = visibleKeys(activeType)
    const series = keys.map(key => {
        const item = SERIES[key]
        return lineSeries(item.name, item.data, item.color, item.fill)
    })
    return {
        animationDuration: 600,
        legend: {
            right: 0,
            top: 0,
            itemWidth: 14,
            itemHeight: 8,
            itemGap: 12,
            textStyle: { fontSize: 11 },
            data: keys.map(key => SERIES[key].name)
        },
        grid: grid({ left: 0, right: 4, top: 32, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            axisPointer: { type: 'line' },
            formatter: params => params
                .map(item => `${item.marker}${item.seriesName}：${item.value}万单`)
                .join('<br/>')
        }),
        xAxis: categoryAxis(dates, { axisLabel: axisLabel({ interval: 0 }) }),
        yAxis: valueAxis({
            min: 0,
            max: 140,
            interval: 35,
            axisLabel: axisLabel(),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series
    }
}
