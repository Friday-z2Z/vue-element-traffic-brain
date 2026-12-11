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
        // right 留出最后一个日期标签的半个宽度，否则末标签会被面板右边界裁掉
        grid: grid({ left: 4, right: 24, top: 24, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            trigger: 'axis',
            formatter: params => params.map(item =>
                // 断点（无历史快照的日期）显「—」
                `${item.marker}${item.seriesName}：${item.value == null ? '-' : `${item.value}家`}`
            ).join('<br/>')
        }),
        xAxis: categoryAxis(data.dates, {
            // UI 稿为稀疏日期标签：每 5 天一个，首尾必显示。
            // 原 interval:0 会把 30 个日期全打出来挤成一团。
            // hideOverlap:false —— 否则最后一个标签（有数据的日期）与前一个 %5 标签
            // 挨得近时会被 ECharts 自动隐藏，导致末端的日期没有刻度。
            axisLabel: axisLabel({
                hideOverlap: false,
                // UI 稿为「11-11」短日期：带年份的 10 个字符太宽，5 天一个间隔会挤在一起
                formatter: value => String(value).replace(/^\d{4}-/, ''),
                // 每 5 天一个 + 首尾必显示，保持与 UI 稿一致的均匀刻度
                interval: (index, value) =>
                    index === 0 || index === data.dates.length - 1 || index % 5 === 0
            })
        }),
        yAxis: valueAxis({
            min: 0,
            // 与 UI 稿一致：0–100，每 10 一格（单位：家）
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
