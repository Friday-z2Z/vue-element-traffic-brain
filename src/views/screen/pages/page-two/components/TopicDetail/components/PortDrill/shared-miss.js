// 涉港集卡专题·一级下钻弹窗共享工具：浅色主题图表 option 构建 + 表格 CSV 导出，
// 六个弹窗复用，避免各自维护同一套浅色图表样式（与 WarningOverview/PortWarning 弹窗图表同风格）

// 浅色主题通用坐标轴样式
const AXIS_LABEL = { color: '#8298b8', fontSize: 10 }
const AXIS_LINE = { lineStyle: { color: '#d7e5f8' }}
const SPLIT_LINE = { lineStyle: { color: '#edf3fb' }}

// 浅色主题面积折线图 option：labels 分类、values 数值、unit tooltip 单位
export function lightLineOption(labels, values, unit = '') {
    return {
        grid: { left: 46, right: 18, top: 18, bottom: 26 },
        tooltip: {
            trigger: 'axis',
            formatter: params => `${params[0].name}<br />${params[0].marker}${params[0].data}${unit}`
        },
        xAxis: { type: 'category', boundaryGap: false, data: labels, axisLabel: AXIS_LABEL, axisLine: AXIS_LINE, axisTick: { show: false }},
        yAxis: { type: 'value', scale: true, axisLabel: AXIS_LABEL, splitLine: SPLIT_LINE },
        series: [{
            type: 'line',
            data: values,
            symbol: 'circle',
            symbolSize: 5,
            itemStyle: { color: '#2f80f7' },
            lineStyle: { width: 2, color: '#2f80f7' },
            areaStyle: { color: 'rgba(47, 128, 247, 0.12)' }
        }]
    }
}

// 浅色主题纵向柱状图 option：yAxisExtra 用于覆盖纵轴（上限/间隔/万位格式化等）
export function lightBarOption(labels, values, yAxisExtra = {}) {
    return {
        grid: { left: 56, right: 18, top: 18, bottom: 26 },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: labels, axisLabel: AXIS_LABEL, axisLine: AXIS_LINE, axisTick: { show: false }},
        yAxis: { type: 'value', axisLabel: AXIS_LABEL, splitLine: SPLIT_LINE, ...yAxisExtra },
        series: [{ type: 'bar', data: values, barMaxWidth: 26, itemStyle: { color: '#2f80f7', borderRadius: [3, 3, 0, 0] }}]
    }
}

// 浅色主题柱线组合图（双 Y 轴）：柱=barValues（左轴），空心点折线=lineValues（右轴）；
// yAxis 数组用于覆盖左右轴（上限/间隔等）
export function lightComboOption(labels, barValues, lineValues, yAxis = []) {
    return {
        grid: { left: 44, right: 44, top: 18, bottom: 26 },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: labels, axisLabel: AXIS_LABEL, axisLine: AXIS_LINE, axisTick: { show: false }},
        yAxis: [
            { type: 'value', axisLabel: AXIS_LABEL, splitLine: SPLIT_LINE, ...(yAxis[0] || {}) },
            { type: 'value', axisLabel: AXIS_LABEL, splitLine: { show: false }, ...(yAxis[1] || {}) }
        ],
        series: [
            { type: 'bar', data: barValues, barMaxWidth: 18, itemStyle: { color: '#2f80f7', borderRadius: [2, 2, 0, 0] }},
            {
                type: 'line',
                yAxisIndex: 1,
                data: lineValues,
                symbol: 'circle',
                symbolSize: 6,
                itemStyle: { color: '#2f80f7', borderColor: '#ffffff', borderWidth: 1.5 },
                lineStyle: { width: 2, color: '#7fb0f9' }
            }
        ]
    }
}

// 详情视图「近 12 个月」折线横轴（跨年月份，与原型一致）
export const DETAIL_MONTH_LABELS = ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10']

// 表格 CSV 导出（与 FreightDrill 系列弹窗导出口径一致）
export function exportCsv(title, columns, rows) {
    const csv = [columns, ...rows]
        .map(row => row.map(cell => '"' + String(cell == null ? '' : cell).replace(/"/g, '""') + '"').join(','))
        .join('\r\n')
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${title}.csv`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
