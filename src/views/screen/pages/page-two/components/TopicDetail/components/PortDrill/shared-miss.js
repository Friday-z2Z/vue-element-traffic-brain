// 涉港集卡专题·共享工具：浅色主题图表 option 构建 + 表格 CSV 导出 + 图表系列切换，
// 六个下钻弹窗与左右面板（PortLeft/PortRight）复用，避免各自维护同一套浅色图表样式
import { toNum } from '@/views/screen/pages/page-two/utils'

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

// 详情视图「近 12 个月」趋势图无对应接口数据（TODO-miss 待后端补充后对接），仅保留空态展示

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

// 动态列宽：第一列（名称/编号类）加宽、其余均分，列数随表定义 columns 变化
export function gridColumns(count) {
    if (!count) return {}
    return { gridTemplateColumns: ['1.6fr', ...Array(count - 1).fill('1fr')].join(' ') }
}

// 状态列徽章类名：表定义动态列按列名（含「状态」）识别，值非空时返回徽章类，非状态列返回 null
// 映射合并各明细表的状态口径（经营状态/运行状态/市场状态/处置状态等）
export function cellBadge(label, value) {
    if (!label || String(label).indexOf('状态') === -1) return null
    const text = value == null ? '' : String(value)
    if (!text) return null
    const map = {
        正常: 'is-green', 正常营运: 'is-green', 已办结: 'is-green', 在营: 'is-green', 在途: 'is-green', 宽松: 'is-green',
        已完成: 'is-green', 已入场: 'is-green',
        整改中: 'is-orange', 空箱积压: 'is-orange', 年审到期: 'is-orange', 待入场: 'is-orange', 作业中: 'is-orange', 待派: 'is-orange',
        紧缺: 'is-red', 异常: 'is-red', 逾期: 'is-red', 超时: 'is-red', 临近逾期: 'is-red', 已取消: 'is-red',
        领驶中: 'is-blue', 顺畅: 'is-blue',
        平稳: 'is-gray', 停驶: 'is-gray', 停用: 'is-gray'
    }
    return ['port-drill__badge', map[text] || 'is-gray']
}

// 档案 kv（[{label, value}]）→ 对象：labelMap 为「字段名: 档案标签」映射，未匹配标签的字段保持空串（空态）
export function mapKv(list, labelMap) {
    const result = {}
    Object.keys(labelMap).forEach(key => { result[key] = '' })
    const items = Array.isArray(list) ? list : []
    items.forEach(item => {
        const key = Object.keys(labelMap).find(name => labelMap[name] === item.label)
        if (key && item.value != null) result[key] = item.value
    })
    return result
}

// 卡片图表 seriesFilter 检测：options 非空才视为有效筛选，否则返回 null（不渲染下拉）
export function detectSeriesFilter(chart) {
    const filter = chart && chart.seriesFilter
    return filter && Array.isArray(filter.options) && filter.options.length ? filter : null
}

// 筛选选项取显示文本（兼容字符串与 {label} 对象两种下发格式）
export function optionLabel(option) {
    return option && typeof option === 'object' ? option.label : option
}

// 图表系列切换：无 seriesFilter 取第一个系列；有 seriesFilter 取选中项对应系列，
// 系列名可能带单位后缀（如「集卡企业(家)」）与筛选选项（「集卡企业」）不一致，
// 按精确同名优先、其次选项名被系列名包含匹配；均无命中（或系列无数据）返回空 data 空态展示，数值统一 toNum 兜底
export function filterChartSeries(list, filter, value) {
    const series = Array.isArray(list) ? list : []
    const active = filter
        ? series.find(item => item && item.name === value) ||
          (value ? series.find(item => item && item.name && String(item.name).indexOf(value) !== -1) : null)
        : series[0]
    return {
        name: (active && active.name) || '',
        data: active && Array.isArray(active.data) ? active.data.map(item => toNum(item, 0)) : []
    }
}
