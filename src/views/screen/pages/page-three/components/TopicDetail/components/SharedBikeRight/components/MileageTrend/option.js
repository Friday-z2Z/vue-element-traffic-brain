import * as echarts from 'echarts/core'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const dates = ['08.01', '08.02', '08.03', '08.04', '08.05', '08.06', '08.07']
const bike = [840, 760, 980, 810, 1200, 1100, 950]
const electric = [560, 500, 670, 540, 780, 700, 620]

const THICKNESS = 12

// 数据点符号：参考工程在线·甬路品质折线图，立体球（右上高光 + 同色柔和光晕）
const buildThumb = color => {
    const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">',
        '<defs>',
        '<radialGradient id="t" cx="68%" cy="28%" r="75%">',
        '<stop offset="0%" stop-color="rgba(255,255,255,0.95)"/>',
        `<stop offset="30%" stop-color="${color}"/>`,
        `<stop offset="72%" stop-color="${color}"/>`,
        '</radialGradient>',
        '</defs>',
        `<circle cx="11" cy="11" r="9" fill="${color}" opacity="0.35"/>`,
        '<circle cx="11" cy="11" r="6" fill="url(#t)"/>',
        '</svg>'
    ].join('')
    return `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

// 末点立体厚度：参考工程在线·甬路品质折线图，用 custom 系列补一个平行四边形
function buildTailSeries(data) {
    return {
        name: '末点',
        type: 'custom',
        data: [[dates.length - 1, data[data.length - 1]]],
        renderItem(params, api) {
            const x = api.coord([api.value(0), api.value(1)])[0]
            const top = api.coord([api.value(0), api.value(1)])
            const bottom = api.coord([api.value(0), 0])
            const points = [
                [top[0] - 8, top[1]],
                [top[0] + THICKNESS - 8, top[1] - THICKNESS],
                [top[0] + THICKNESS - 8, bottom[1] - THICKNESS],
                [top[0] - 8, bottom[1]]
            ]
            return { type: 'polygon', shape: { points }, style: { fill: '#3b82f6' }, silent: true }
        },
        z: 2
    }
}

const lineSeries = (name, data, color, fill) => ({
    name,
    type: 'line',
    smooth: true,
    symbol: buildThumb(color),
    symbolSize: 12,
    showSymbol: true,
    data,
    lineStyle: { color, width: 2.5 },
    itemStyle: { color },
    areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: fill },
            { offset: 1, color: 'rgba(255,255,255,0.02)' }
        ])
    },
    z: 3
})

const SERIES = {
    bike: { name: '单车', data: bike, color: '#2D7CFF', fill: 'rgba(45,124,255,0.32)' },
    electric: { name: '电单车', data: electric, color: '#8DB8F5', fill: 'rgba(141,184,245,0.2)' }
}

const visibleKeys = activeType => activeType === 'total'
    ? ['bike', 'electric']
    : [activeType].filter(key => SERIES[key])

export function buildMileageTrendOption(activeType = 'total') {
    const keys = visibleKeys(activeType)
    const series = keys.map(key => {
        const item = SERIES[key]
        return lineSeries(item.name, item.data, item.color, item.fill)
    })
    const tailData = SERIES[keys[keys.length - 1]].data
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
                .filter(item => ['单车', '电单车'].includes(item.seriesName))
                .map(item => `${item.marker}${item.seriesName}：${item.value}万公里`)
                .join('<br/>')
        }),
        xAxis: categoryAxis(dates, { axisLabel: axisLabel({ interval: 0 }) }),
        yAxis: valueAxis({
            min: 0,
            max: 1550,
            interval: 388,
            axisLabel: axisLabel({ formatter: value => value.toLocaleString('en-US') }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [...series, buildTailSeries(tailData)]
    }
}
