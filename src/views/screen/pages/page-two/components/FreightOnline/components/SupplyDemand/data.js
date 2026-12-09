import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { CYLINDER_TONES, cylinderBarSeries, cylinderHighlight } from '@/views/screen/utils/cylinderBar'

// 立体圆柱柱状图（复用 utils/cylinderBar 公共柱体组装）
// 纵轴上限按数据自适应，避免写死导致截断
export function buildFreightOption(rows) {
    const names = rows.map(item => item.name)
    const values = rows.map(item => item.value)
    const max = Math.max(...values, 1)
    const step = Math.ceil(max / 7)
    return {
        grid: grid({ left: 2, right: 4, top: 20, bottom: 0 }),
        tooltip: tooltip({
            axisPointer: { type: 'shadow' },
            formatter: params => `${params[0].axisValue}<br />${params[0].value} 万吨`
        }),
        xAxis: categoryAxis(names, {
            axisLabel: axisLabel({ fontSize: 11, rotate: 35, margin: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: step * 7,
            interval: step,
            axisLabel: axisLabel({ fontSize: 11 }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            ...cylinderBarSeries({
                name: '日均货运量',
                data: values,
                tone: CYLINDER_TONES.sky,
                label: valueLabel({ color: '#3a5680', fontWeight: 700, distance: 6 })
            }),
            cylinderHighlight({ data: values })
        ]
    }
}
