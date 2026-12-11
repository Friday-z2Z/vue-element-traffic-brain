import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const areaGradient = (color, opacity) => ({
    type: 'linear',
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
        { offset: 0, color: `rgba(${color}, ${opacity})` },
        { offset: 1, color: `rgba(${color}, 0.02)` }
    ]
})

export function buildOption(data) {
    return {
        grid: grid({ left: 4, right: 12, top: 24, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            trigger: 'axis',
            formatter: params => params.map(item =>
                // 断点（无历史快照的日期）显「—」
                `${item.marker}${item.seriesName}：${item.value == null ? '-' : `${item.value}家`}`
            ).join('<br/>')
        }),
        xAxis: categoryAxis(data.dates, {
            axisLabel: axisLabel({ interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: 100,
            interval: 10,
            axisLabel: axisLabel(),
            splitLine: splitLine()
        }),
        series: [
            {
                name: '红码',
                type: 'line',
                smooth: true,
                symbol: 'none',
                data: data.red,
                lineStyle: { color: '#f0475f', width: 3 },
                itemStyle: { color: '#f0475f' },
                areaStyle: { color: areaGradient('240, 71, 95', 0.28) },
                z: 3
            },
            {
                name: '黄码',
                type: 'line',
                smooth: true,
                symbol: 'none',
                data: data.yellow,
                lineStyle: { color: '#ffb400', width: 3 },
                itemStyle: { color: '#ffb400' },
                areaStyle: { color: areaGradient('255, 180, 0', 0.28) },
                z: 2
            }
        ]
    }
}
