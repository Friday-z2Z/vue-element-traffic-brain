// 重大节假日客流专题：2026 年春节假（2/16~2/23）公铁水民航客流
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

export const holidayOptions = [
    { label: '2026年春节假', value: 'spring2026' },
    { label: '2025年国庆假', value: 'national2025' }
]

const days = ['2/16\n除夕', '2/17\n初一', '2/18\n初二', '2/19\n初三', '2/20\n初四', '2/21\n初五', '2/22\n初六', '2/23\n初七']

const seriesMeta = [
    { name: '公路', color: '#8B5CF6', total: 2670, values: [268, 238, 420, 650, 590, 380, 260, 365] },
    { name: '铁路', color: '#22B573', total: 1480, values: [238, 300, 320, 560, 610, 430, 390, 630] },
    { name: '水路', color: '#F5892A', total: 420, values: [370, 465, 320, 268, 295, 380, 420, 375] },
    { name: '民航', color: '#2D7BFF', total: 290, values: [248, 230, 360, 720, 580, 350, 715, 240] }
]

const factor = { spring2026: 1, national2025: 0.88 }

export function getHolidayFlowData(key = 'spring2026') {
    const f = factor[key] || 1
    const items = seriesMeta.map(item => ({
        name: item.name,
        color: item.color,
        total: Math.round(item.total * f),
        values: item.values.map(v => Math.round(v * f))
    }))
    const grand = Math.round(4860 * f)
    return { days, items, grand, unit: '万/人次' }
}

export function buildHolidayFlowOption(data) {
    const values = (data.items || []).reduce((list, item) => list.concat(item.values || []), [])
    const peak = Math.max(1, ...values, 1)
    const max = Math.ceil(peak * 1.15)
    return {
        animationDuration: 600,
        legend: {
            top: 0,
            right: 0,
            itemWidth: 14,
            itemHeight: 10,
            itemGap: 16,
            textStyle: { color: '#5b7295', fontSize: 12 },
            data: (data.items || []).map(item => item.name)
        },
        grid: grid({ left: 4, right: 12, top: 20, bottom: 4 }),
        tooltip: tooltip({
            axisPointer: { type: 'line' },
            formatter: params => {
                const head = params[0].axisValue.replace('\n', ' ')
                const unit = data.unit || '人次'
                const lines = params.map(item => `${item.marker}${item.seriesName}：${item.value}${unit}`)
                return `${head}<br/>${lines.join('<br/>')}`
            }
        }),
        xAxis: categoryAxis(data.days, {
            axisLabel: axisLabel({ fontSize: 11, interval: 0, lineHeight: 14 })
        }),
        yAxis: valueAxis({
            min: 0,
            max,
            interval: Math.max(1, Math.ceil(max / 4)),
            axisLabel: axisLabel({ fontSize: 11, formatter: value => Math.round(value) }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: (data.items || []).map(item => ({
            name: item.name,
            type: 'line',
            data: item.values,
            symbol: 'emptyCircle',
            symbolSize: 7,
            smooth: false,
            label: valueLabel({ color: item.color }),
            lineStyle: { color: item.color, width: 2 },
            itemStyle: { color: item.color, borderColor: '#fff', borderWidth: 1 },
            z: 3
        }))
    }
}
