import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

// 立体 3D 柱（统一走 utils/bar3d）
export function buildBarOption(rows, color = '#2F6BFF') {
    const names = rows.map(item => item.name)
    const values = rows.map(item => item.value)
    const max = Math.max(...values, 1)
    // 柱顶和数值标签需要留出空间，避免最大值贴住图表上沿被裁切。
    const step = Math.ceil(max * 1.2 / 4)
    return {
        animationDuration: 600,
        tooltip: tooltip({
            axisPointer: { type: 'shadow' },
            formatter: params => {
                const item = params.find(p => p.value && p.value[4] === 1)
                if (!item) return ''
                return `${item.axisValue}<br />${item.marker}${item.value[2]} 次`
            }
        }),
        grid: grid({ left: 2, right: 6, top: 24, bottom: 0 }),
        xAxis: categoryAxis(names, {
            axisLabel: axisLabel({ fontSize: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: step * 4,
            interval: step,
            // 迷你图高度不足，五个刻度标签会互相重叠；柱顶已标注数值，隐藏刻度只留网格线
            axisLabel: { show: false },
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            bar3DSeries({
                name: '申报完成数',
                data: values,
                color,
                barWidth: 18,
                label: { color, formatter: value => Number(value).toLocaleString('zh-CN') }
            })
        ]
    }
}
