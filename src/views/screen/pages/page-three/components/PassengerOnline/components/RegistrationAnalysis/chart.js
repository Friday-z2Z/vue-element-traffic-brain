// 注册地分析柱状图：复用「甬智畅行 - 区县市统计分析」的伪 3D 圆柱柱体实现
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { capSeries, cylinderImage, highlightImage } from '@/views/screen/utils/pseudo3D'
import { registrationData } from './data'

const CYLINDER_STOPS = [
    ['0%', '#0F68D6'],
    ['20%', '#2793FF'],
    ['50%', '#6DBBFF'],
    ['80%', '#2793FF'],
    ['100%', '#0F68D6']
]

export function buildOption() {
    const names = registrationData.map(item => item.name)
    const values = registrationData.map(item => item.value)

    return {
        animationDuration: 600,
        tooltip: tooltip({
            axisPointer: { type: 'shadow' },
            formatter: params => `${params[0].axisValue}<br />${params[0].value}起`
        }),
        grid: grid({ left: 4, right: 8, top: 20, bottom: 0 }),
        xAxis: categoryAxis(names, {
            axisLabel: axisLabel({ fontSize: 12, rotate: 35, margin: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: 57,
            interval: 14.25,
            axisLabel: axisLabel({
                fontSize: 12,
                formatter: value => Math.round(value)
            }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            {
                name: '预警数',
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
