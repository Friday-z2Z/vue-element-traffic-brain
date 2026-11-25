import { darken, svgImage } from '@/views/screen/utils/pseudo3D'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

// 提箱单申报完成率分析：12 个月数据
const monthly = [
    { name: '1月', value: 2250 },
    { name: '2月', value: 2050 },
    { name: '3月', value: 3000 },
    { name: '4月', value: 3300 },
    { name: '5月', value: 3050 },
    { name: '6月', value: 2200 },
    { name: '7月', value: 2000 },
    { name: '8月', value: 3250 },
    { name: '9月', value: 1950 },
    { name: '10月', value: 2950 },
    { name: '11月', value: 3000 },
    { name: '12月', value: 2780 }
]

export const monthlyRows = monthly

// 伪 3D 立方柱：左半侧面主色变暗、右半正面主色渐变到 60% 透明（同「开工完工趋势」）
const cubeImage = (color) => {
    const shade = darken(color, 0.1)
    return svgImage([
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="100" viewBox="0 0 14 100" preserveAspectRatio="none">',
        '<defs>',
        '<linearGradient id="front" x1="0" y1="0" x2="0" y2="1">',
        `<stop offset="0%" stop-color="${color}" stop-opacity="1"/>`,
        `<stop offset="100%" stop-color="${color}" stop-opacity="0.6"/>`,
        '</linearGradient>',
        '</defs>',
        `<path d="M0,0 L7,0 L7,100 L0,100 Z" fill="${shade}"/>`,
        '<path d="M7,0 L14,0 L14,100 L7,100 Z" fill="url(#front)"/>',
        '</svg>'
    ].join(''))
}

export function buildBarOption(rows, color = '#2F6BFF') {
    const names = rows.map(item => item.name)
    const values = rows.map(item => item.value)
    return {
        animationDuration: 600,
        tooltip: tooltip({
            axisPointer: { type: 'shadow' },
            formatter: params => `${params[0].axisValue}<br />${params[0].value} 次`
        }),
        grid: grid({ left: 2, right: 6, top: 20, bottom: 0 }),
        xAxis: categoryAxis(names, {
            axisLabel: axisLabel({ fontSize: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: 4000,
            interval: 1000,
            axisLabel: axisLabel({ fontSize: 12 }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            {
                name: '申报完成数',
                type: 'pictorialBar',
                data: values,
                symbol: cubeImage(color),
                symbolSize: [14, '100%'],
                barWidth: 16,
                symbolOffset: [0, 0],
                label: valueLabel({ color: '#2F6BFF' }),
                itemStyle: { color },
                z: 2
            },
            {
                name: '顶面',
                type: 'pictorialBar',
                data: values,
                symbol: 'diamond',
                symbolSize: [14, 9],
                symbolPosition: 'end',
                symbolOffset: [0, '-50%'],
                barWidth: 16,
                barGap: '-100%',
                itemStyle: { color },
                tooltip: { show: false },
                z: 3
            }
        ]
    }
}
