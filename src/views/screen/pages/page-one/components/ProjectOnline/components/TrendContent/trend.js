import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import { nullableNumber } from '../../project-adapter'

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

export const tabs = [
    { label: '开工趋势', value: 'start' },
    { label: '完工趋势', value: 'done' }
]

// 接口不可用时保留原型展示。
export const chartData = {
    start: {
        months,
        plan: [1200, 2400, 3600, 4200, 5100, 5800, 6200, 6600, 7000, 7300, 7600, 7800],
        actual: [1000, 2100, 3200, 3900, 4600, 5200, 5700, 6100, 6500, 6900, 7200, 7500],
        rate: [5, 10, 18, 25, 33, 42, 50, 60, 68, 78, 86, 94]
    },
    done: {
        months,
        plan: [800, 1600, 2500, 3300, 4200, 5000, 5600, 6200, 6700, 7100, 7500, 7800],
        actual: [600, 1300, 2100, 2900, 3600, 4400, 5100, 5700, 6200, 6700, 7100, 7500],
        rate: [3, 8, 14, 22, 30, 38, 46, 55, 64, 73, 82, 90]
    }
}

export const monthlyData = {
    start: {
        plan: [510, 530, 590, 650, 690, 680, 620, 600, 565, 610, 680, 600],
        actual: [370, 385, 405, 470, 565, 525, 455, 390, 385, 435, 535, 465]
    },
    done: {
        plan: [300, 320, 350, 380, 420, 450, 480, 500, 520, 540, 560, 580],
        actual: [210, 240, 260, 300, 360, 390, 430, 450, 470, 490, 520, 555]
    }
}

const eventType = type => type === 'done' ? 'finish' : 'start'

// 将接口月度记录补齐到 12 个月。缺失月份和 null 均保持为空，不按 0 处理。
export function adaptTrend(response, type = 'start') {
    const data = response && response.data !== undefined ? response.data : response
    const records = data && Array.isArray(data.trend) ? data.trend : []
    const byMonth = new Map()
    records.forEach(item => {
        const matched = String(item.month || '').match(/(?:^|-)(\d{1,2})$/)
        if (matched) byMonth.set(Number(matched[1]), item)
    })
    const rows = months.map((month, index) => byMonth.get(index + 1) || null)
    return {
        months,
        eventType: eventType(type),
        projectCount: nullableNumber(data && data.projectCount),
        plan: rows.map(item => item ? nullableNumber(item.cumulativePlan) : null),
        actual: rows.map(item => item ? nullableNumber(item.cumulativeActual) : null),
        rate: rows.map(item => item ? nullableNumber(item.completionRate) : null),
        monthly: {
            plan: rows.map(item => item ? nullableNumber(item.planned) : null),
            actual: rows.map(item => item ? nullableNumber(item.actual) : null)
        },
        source: 'api'
    }
}

export function monthlyRows(type, source) {
    const trend = source || {}
    const data = trend.monthly || monthlyData[type] || monthlyData.start
    return months.map((month, index) => {
        const plan = data.plan[index]
        const actual = data.actual[index]
        const validPlan = nullableNumber(plan)
        const validActual = nullableNumber(actual)
        const rate = validPlan && validActual !== null ? Number((validActual / validPlan * 100).toFixed(1)) : null
        return { month, plan: validPlan, actual: validActual, rate }
    })
}

export function monthlySummary(type, source) {
    const rows = monthlyRows(type, source)
    const valid = rows.filter(row => row.plan !== null || row.actual !== null)
    const plan = valid.some(row => row.plan !== null) ? rows.reduce((sum, row) => sum + (row.plan || 0), 0) : null
    const actual = valid.some(row => row.actual !== null) ? rows.reduce((sum, row) => sum + (row.actual || 0), 0) : null
    const rate = plan && actual !== null ? Number((actual / plan * 100).toFixed(1)) : null
    return { plan, actual, rate }
}

const BAR_OFFSET = 8
const BAR_WIDTH = 12
const displayValue = value => value === null || value === undefined ? '-' : value

export function buildOption(data) {
    const word = data.eventType === 'finish' ? '完工' : '开工'
    const names = [`累计${word}计划`, `累计已${word}`, '累计完成率']
    const values = [...data.plan, ...data.actual].filter(value => nullableNumber(value) !== null).map(Number)
    const rawMax = values.length ? Math.max(...values) : 0
    const axisMax = Math.max(4, Math.ceil(rawMax * 1.15 / 4) * 4)
    return {
        animationDuration: 600,
        grid: grid({ left: 0, right: 0, top: 40, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            formatter: params => params.filter(item => names.includes(item.seriesName)).map(item => {
                const unit = item.seriesName === '累计完成率' ? '%' : '个'
                const value = Array.isArray(item.value) ? item.value[2] : item.value
                return `${item.marker}${item.seriesName}：${displayValue(value)}${value === null ? '' : unit}`
            }).join('<br/>')
        }),
        xAxis: categoryAxis(data.months, { axisLabel: axisLabel({ interval: 0 }) }),
        yAxis: [
            valueAxis({ min: 0, max: axisMax, interval: axisMax / 4, axisLabel: axisLabel(), splitLine: splitLine() }),
            valueAxis({ min: 0, max: 100, interval: 25, axisLabel: axisLabel({ formatter: '{value}%' }), splitLine: { show: false }})
        ],
        series: (() => {
            const groups = [
                { name: names[0], data: data.plan, color: '#02CAFF', offset: -BAR_OFFSET },
                { name: names[1], data: data.actual, color: '#2D93FA', offset: BAR_OFFSET }
            ]
            const arr = []
            groups.forEach((group, index) => {
                const other = groups[1 - index].data
                arr.push(bar3DSeries({
                    name: group.name,
                    data: group.data,
                    color: group.color,
                    barWidth: BAR_WIDTH,
                    offset: group.offset,
                    label: {
                        color: group.color,
                        fontSize: 10,
                        anchor: 'category',
                        peer: dataIndex => other[dataIndex],
                        formatter: raw => displayValue(raw),
                        offsetY: (raw, top, dataIndex) => {
                            const current = nullableNumber(group.data[dataIndex])
                            const peer = nullableNumber(other[dataIndex])
                            const higher = index === 0 ? current >= peer : current > peer
                            return higher ? -10 : 0
                        }
                    }
                }))
            })
            arr.push({
                name: '累计完成率',
                type: 'line',
                yAxisIndex: 1,
                data: data.rate,
                symbol: 'emptyCircle',
                symbolSize: 7,
                label: valueLabel({ color: '#f5a623', formatter: params => params.value === null ? '' : `${params.value}%` }),
                lineStyle: { color: '#f5a623', width: 2 },
                itemStyle: { color: '#f5a623', borderWidth: 2 },
                z: 5
            })
            return arr
        })()
    }
}
