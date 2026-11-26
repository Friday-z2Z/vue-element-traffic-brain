import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { CYLINDER_TONES, cylinderBarSeries, cylinderHighlight } from '@/views/screen/utils/cylinderBar'

export function buildOption(districts, values, options = {}) {
    const { max = 600, interval = 100 } = options
    return {
        tooltip: tooltip({ axisPointer: { type: 'shadow' }}),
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
            ...cylinderBarSeries({
                name: '数量',
                data: values,
                tone: CYLINDER_TONES.blue,
                label: valueLabel({ color: '#1b3a63' })
            }),
            cylinderHighlight({ data: values })
        ]
    }
}
