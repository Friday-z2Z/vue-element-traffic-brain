import { darken, svgImage } from '@/views/screen/utils/pseudo3D'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

// 合计下拉口径；每个口径一组客运量（万人次）与同比（%）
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

// 柱身：左半暗、右半主色渐变，顶部菱形切面另起 series，避免矮柱被压扁
const cubeImage = color => {
    const dark = darken(color, 0.1)
    const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="100" viewBox="0 0 14 100" preserveAspectRatio="none">',
        '<defs>',
        '<linearGradient id="side" x1="0" y1="0" x2="0" y2="1">',
        `<stop offset="0%" stop-color="${color}" stop-opacity="1"/>`,
        `<stop offset="100%" stop-color="${color}" stop-opacity="0.65"/>`,
        '</linearGradient>',
        '</defs>',
        `<path d="M0,0 L7,0 L7,100 L0,100 Z" fill="${dark}"/>`,
        '<path d="M7,0 L14,0 L14,100 L7,100 Z" fill="url(#side)"/>',
        '</svg>'
    ].join('')
    return svgImage(svg)
}

const BAR_COLOR = '#2D93FA'

export function buildTrendOption(data) {
    const bar = {
        name: '客运量',
        type: 'pictorialBar',
        data: data.volume,
        symbol: cubeImage(BAR_COLOR),
        symbolSize: [14, '100%'],
        barWidth: 16,
        label: valueLabel({ color: '#1b3a63' }),
        itemStyle: { color: BAR_COLOR },
        z: 2
    }
    const top = {
        name: '客运量',
        type: 'pictorialBar',
        data: data.volume,
        symbol: 'diamond',
        symbolSize: [14, 10],
        symbolPosition: 'end',
        symbolOffset: [0, '-50%'],
        barWidth: 16,
        barGap: '-100%',
        itemStyle: { color: '#5AB6FF' },
        tooltip: { show: false },
        z: 3
    }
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
                .map(item => `${item.marker}${item.seriesName}：${item.value}${item.seriesName === '同比' ? '%' : '万人次'}`)
                .join('<br/>')
        }),
        xAxis: categoryAxis(months, { axisLabel: axisLabel({ interval: 0 }) }),
        yAxis: [
            valueAxis({
                min: 0,
                max: 17510,
                interval: 5837,
                axisLabel: axisLabel(),
                splitLine: splitLine()
            }),
            valueAxis({
                min: 0,
                max: 8,
                interval: 2,
                axisLabel: axisLabel({ formatter: '{value}%' }),
                splitLine: { show: false }
            })
        ],
        series: [bar, top, line]
    }
}
