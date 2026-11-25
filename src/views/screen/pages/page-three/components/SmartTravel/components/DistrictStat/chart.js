import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { capSeries, cylinderImage, highlightImage } from '@/views/screen/utils/pseudo3D'

const CYLINDER_STOPS = [
    ['0%', '#0F68D6'],
    ['20%', '#2793FF'],
    ['50%', '#6DBBFF'],
    ['80%', '#2793FF'],
    ['100%', '#0F68D6']
]

export function buildOption(districts, values, options = {}) {
    const { max = 600, interval = 100 } = options
    return {
        animation: true,
        animationDuration: 800,
        animationEasing: 'cubicOut',
        tooltip: tooltip({ axisPointer: { type: 'shadow' } }),
        grid: grid({ left: 0, right: 0, top: 20, bottom: 0 }),
        xAxis: categoryAxis(districts, {
            axisLine: axisLine(),
            axisLabel: axisLabel({ fontSize: 11, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max,
            interval,
            axisLabel: axisLabel({ fontSize: 11 }),
            splitLine: splitLine()
        }),
        series: [
            {
                name: '数量',
                type: 'pictorialBar',
                data: values,
                symbol: cylinderImage(CYLINDER_STOPS),
                symbolSize: [14, '100%'],
                barWidth: 16,
                symbolOffset: [0, 0],
                label: valueLabel({ color: '#1b3a63' }),
                z: 2
            },
            capSeries('顶盖', values, 'end', '#6DBBFF', 4),
            capSeries('底盖', values, 'start', '#0F68D6', 2),
            {
                name: '高光',
                type: 'pictorialBar',
                data: values,
                symbol: highlightImage(),
                symbolSize: [14, '100%'],
                barWidth: 16,
                symbolOffset: [0, 0],
                barGap: '-100%',
                tooltip: { show: false },
                z: 3
            }
        ]
    }
}
