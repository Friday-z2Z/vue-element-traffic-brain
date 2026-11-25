// 城际客运分析：公路/铁路/水路/民航口径下各区县的客运量与周转量
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { capSeries, cylinderImage, highlightImage } from '@/views/screen/utils/pseudo3D'

export const modeOptions = [
    { label: '公路', value: 'road' },
    { label: '铁路', value: 'rail' },
    { label: '水路', value: 'water' },
    { label: '民航', value: 'air' }
]

// 各区县柱状数据（万人次），合计约 10130
const districts = [
    { name: '海曙区', value: 51 },
    { name: '鄞州区', value: 55 },
    { name: '镇海区', value: 45 },
    { name: '江北区', value: 18 },
    { name: '北仑区', value: 43 },
    { name: '奉化区', value: 37 },
    { name: '余姚市', value: 18 },
    { name: '慈溪市', value: 39 },
    { name: '宁海县', value: 32 },
    { name: '象山县', value: 56 }
]

const factor = { 2026: 1, 2025: 0.93 }
const modeFactor = { road: 1, rail: 0.72, water: 0.35, air: 0.22 }

export function getIntercityAnalysisData(mode = 'road', year = '2026') {
    const f = (factor[year] || 1) * (modeFactor[mode] || 1)
    const rows = districts.map(item => ({ ...item, value: Math.round(item.value * f) }))
    const passenger = Math.round(rows.reduce((sum, item) => sum + item.value, 0) * 2.75)
    const turnover = Math.round(passenger * 0.21)
    return {
        passenger: passenger.toLocaleString('en-US'),
        turnover: turnover.toLocaleString('en-US'),
        rows,
        unitLabel: (modeOptions.find(m => m.value === mode) || modeOptions[0]).label
    }
}

const CYLINDER_STOPS = [
    ['0%', '#0F68D6'],
    ['20%', '#2793FF'],
    ['50%', '#6DBBFF'],
    ['80%', '#2793FF'],
    ['100%', '#0F68D6']
]

export function buildAnalysisOption(rows) {
    const names = rows.map(item => item.name)
    const values = rows.map(item => item.value)
    return {
        animationDuration: 600,
        tooltip: tooltip({
            axisPointer: { type: 'shadow' },
            formatter: params => `${params[0].axisValue}<br />${params[0].value}万人次`
        }),
        grid: grid({ left: 4, right: 8, top: 20, bottom: 0 }),
        xAxis: categoryAxis(names, {
            axisLabel: axisLabel({ fontSize: 11, rotate: 35, margin: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: 57,
            interval: 14.25,
            axisLabel: axisLabel({ fontSize: 11, formatter: value => Math.round(value) }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            {
                name: '客运量',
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
