// 注册地分析柱状图：复用公共伪 3D 圆柱柱体（utils/cylinderBar）
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { CYLINDER_TONES, cylinderBarSeries, cylinderHighlight } from '@/views/screen/utils/cylinderBar'
export function buildOption(rows) {
    const source = rows || []
    const names = source.map(item => item.name)
    const values = source.map(item => item.value)
    const peak = Math.max(1, ...values, 1)
    const max = Math.ceil(peak * 1.2)

    return {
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
            max,
            interval: Math.max(1, Math.ceil(max / 4)),
            axisLabel: axisLabel({
                fontSize: 12,
                formatter: value => Math.round(value)
            }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            ...cylinderBarSeries({
                name: '预警数',
                data: values,
                tone: CYLINDER_TONES.blue,
                label: valueLabel({ color: '#1b3a63' })
            }),
            cylinderHighlight({ data: values })
        ]
    }
}
