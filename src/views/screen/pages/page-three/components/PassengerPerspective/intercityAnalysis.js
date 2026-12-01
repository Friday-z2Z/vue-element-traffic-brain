// 城际客运分析：公路/铁路/水路/民航四种口径的统计卡与图表数据
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { CYLINDER_TONES, cylinderBarSeries, cylinderHighlight } from '@/views/screen/utils/cylinderBar'
import { getCurrentYear } from '@/views/screen/utils/date'

export const modeOptions = [
    { label: '公路', value: 'road' },
    { label: '铁路', value: 'rail' },
    { label: '水路', value: 'water' },
    { label: '民航', value: 'air' }
]

export const analysisMetricOptions = [
    { label: '客运量', value: 'passenger' },
    { label: '旅客周转量', value: 'turnover' }
]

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

const format = value => Math.round(value).toLocaleString('en-US')
const sum = rows => rows.reduce((total, item) => total + item.value, 0)
const buildRows = f => districts.map(item => ({ ...item, value: Math.round(item.value * f) }))
const dynamicMax = rows => Math.ceil(Math.max(...rows.map(item => item.value)) * 1.15 / 5) * 5

export function getIntercityAnalysisData(mode = 'road', year = '2026', metric = 'passenger') {
    const yearFactor = factor[year] || 1
    const endYear = Number(year) || Number(getCurrentYear())

    if (mode === 'air') {
        const years = Array.from({ length: 5 }, (_, index) => endYear - 4 + index)
        const airFactors = [0.78, 0.84, 0.9, 0.95, 1]
        const values = airFactors.map(f => Math.round(360 * f * yearFactor))
        return {
            mode,
            metric: 'passenger',
            stats: [{ label: '运输总量', value: format(values[values.length - 1]), unit: '万人' }],
            rows: [],
            line: { categories: years.map(item => `${item}年`), values },
            chartMax: 0
        }
    }

    if (mode === 'water') {
        const rows = buildRows(yearFactor * (metric === 'turnover' ? 0.28 : modeFactor.water))
        const total = sum(rows)
        const inland = Math.round(total * 0.58)
        return {
            mode,
            metric,
            stats: [
                { label: '合计', value: format(total), unit: '万/人次' },
                { label: '内河', value: format(inland), unit: '万/人次' },
                { label: '沿海', value: format(total - inland), unit: '万/人次' }
            ],
            rows,
            line: null,
            chartMax: dynamicMax(rows)
        }
    }

    if (mode === 'rail') {
        const rows = buildRows(yearFactor * modeFactor.rail)
        const total = sum(rows)
        const send = Math.round(total * 0.51)
        return {
            mode,
            metric: 'passenger',
            stats: [
                { label: '旅客到发量', value: format(total), unit: '万/人次' },
                { label: '旅客发送量', value: format(send), unit: '万/人次' },
                { label: '旅客到达量', value: format(total - send), unit: '万/人次' }
            ],
            rows,
            line: null,
            chartMax: dynamicMax(rows)
        }
    }

    const rows = buildRows(yearFactor * modeFactor.road)
    const passenger = Math.round(sum(rows) * 2.75)
    const turnover = Math.round(passenger * 0.21)
    return {
        mode: 'road',
        metric: 'passenger',
        stats: [
            { label: '客运量', value: format(passenger), unit: '万/人次' },
            { label: '周转量', value: format(turnover), unit: '万/人次公里' }
        ],
        rows,
        line: null,
        chartMax: 57,
        unitLabel: '公路'
    }
}

export function buildAnalysisOption(rows, max = 57) {
    const names = rows.map(item => item.name)
    const values = rows.map(item => item.value)
    return {
        tooltip: tooltip({
            axisPointer: { type: 'shadow' },
            formatter: params => `${params[0].axisValue}<br />${params[0].value}万/人次`
        }),
        grid: grid({ left: 4, right: 8, top: 20, bottom: 0 }),
        xAxis: categoryAxis(names, {
            axisLabel: axisLabel({ fontSize: 11, rotate: 35, margin: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max,
            interval: max === 57 ? 14.25 : Math.ceil(max / 4 / 5) * 5,
            axisLabel: axisLabel({ fontSize: 11, formatter: value => Math.round(value) }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            ...cylinderBarSeries({
                name: '客运量',
                data: values,
                tone: CYLINDER_TONES.blue,
                label: valueLabel({ color: '#1b3a63' })
            }),
            cylinderHighlight({ data: values })
        ]
    }
}

export function buildAirLineOption(line) {
    const max = Math.ceil(Math.max(...line.values) * 1.15 / 100) * 100
    return {
        animationDuration: 600,
        legend: {
            left: 0,
            top: 0,
            itemWidth: 14,
            itemHeight: 8,
            itemGap: 12,
            textStyle: { fontSize: 11 },
            data: ['运输总量']
        },
        grid: grid({ left: 4, right: 8, top: 32, bottom: 0 }),
        tooltip: tooltip({
            formatter: params => `${params[0].axisValue}<br />运输总量：${params[0].value}万人`
        }),
        xAxis: categoryAxis(line.categories, {
            axisLabel: axisLabel({ fontSize: 11, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max,
            interval: Math.ceil(max / 4 / 100) * 100,
            axisLabel: axisLabel({ fontSize: 11 }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [{
            name: '运输总量',
            type: 'line',
            data: line.values,
            symbol: 'circle',
            symbolSize: 7,
            label: valueLabel({ color: '#117BF4' }),
            lineStyle: { color: '#117BF4', width: 2 },
            itemStyle: { color: '#117BF4', borderWidth: 2 },
            areaStyle: {
                color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [
                        { offset: 0, color: 'rgba(17, 123, 244, 0.28)' },
                        { offset: 1, color: 'rgba(17, 123, 244, 0.02)' }
                    ]
                }
            },
            z: 5
        }]
    }
}
