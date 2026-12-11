import * as echarts from 'echarts/core'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

// 数据点符号：立体球（右上高光 + 同色柔和光晕）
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

export function buildMonthlyTrendOption(values = []) {
    const color = '#22C4A3'
    const data = Array.from({ length: 12 }, (_, index) => (values[index] === undefined ? 0 : values[index]))
    // 纵轴按数据自适应：4 等分向上取整
    const step = Math.max(Math.ceil(Math.max(...data, 0) / 4), 1)
    return {
        animationDuration: 600,
        legend: {
            right: 0,
            top: 0,
            itemWidth: 14,
            itemHeight: 8,
            itemGap: 12,
            textStyle: { fontSize: 11 },
            data: ['月度']
        },
        grid: grid({ left: 0, right: 6, top: 32, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            axisPointer: { type: 'line' },
            formatter: params => `${params[0].marker}${params[0].seriesName}：${params[0].value}万单`
        }),
        xAxis: categoryAxis(months, { axisLabel: axisLabel({ interval: 0 }) }),
        yAxis: valueAxis({
            min: 0,
            max: step * 4,
            interval: step,
            axisLabel: axisLabel(),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [{
            name: '月度',
            type: 'line',
            smooth: true,
            symbol: buildThumb(color),
            symbolSize: 12,
            data,
            lineStyle: { color, width: 2.5 },
            itemStyle: { color },
            areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: 'rgba(34,196,163,0.28)' },
                    { offset: 1, color: 'rgba(255,255,255,0.02)' }
                ])
            },
            z: 3
        }]
    }
}
