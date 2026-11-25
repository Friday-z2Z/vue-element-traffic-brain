import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

// 分段器选项（开工趋势 / 完工趋势），value 对应 chartData 的 key
export const tabs = [
    { label: '开工趋势', value: 'start' },
    { label: '完工趋势', value: 'done' }
]

// 自定义图例：柱为方块、完成率为圆点
export const legend = [
    { label: '累计开工计划', shape: 'square', color: '#24B5FD' },
    { label: '累计已开工', shape: 'square', color: '#2D93FA' },
    { label: '累计完成率', shape: 'dot', color: '#f5a623' }
]

// 示意数据：两根柱为累计项目数（左轴），折线为累计完成率百分比（右轴）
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

// 两组并排柱：custom 系列不会自动分槽，用 offset 手动左右错开（负数靠左、正数靠右）
const BAR_OFFSET = 8
const BAR_WIDTH = 12

// 弹窗「月度明细」数据：每月计划/实际完成数（开工趋势按设计稿数值）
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

// 逐月明细行：完成率 = 实际 / 计划，保留一位小数
export function monthlyRows(type) {
    const data = monthlyData[type] || monthlyData.start
    return months.map((month, index) => {
        const plan = data.plan[index] || 0
        const actual = data.actual[index] || 0
        const rate = plan ? Number(((actual / plan) * 100).toFixed(1)) : 0
        return { month, plan, actual, rate }
    })
}

// 年度汇总：合计计划 / 合计实际 / 整体完成率
export function monthlySummary(type) {
    const rows = monthlyRows(type)
    const plan = rows.reduce((sum, row) => sum + row.plan, 0)
    const actual = rows.reduce((sum, row) => sum + row.actual, 0)
    const rate = plan ? Number(((actual / plan) * 100).toFixed(1)) : 0
    return { plan, actual, rate }
}

export function buildOption(data) {
    return {
        animationDuration: 600,
        grid: grid({ left: 0, right: 0, top: 40, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            formatter: params => {
                const visible = params.filter(item =>
                    ['累计开工计划', '累计已开工', '累计完成率'].includes(item.seriesName)
                )
                return visible.map(item => {
                    const unit = item.seriesName === '累计完成率' ? '%' : '个'
                    const value = Array.isArray(item.value) ? item.value[2] : item.value
                    return `${item.marker}${item.seriesName}：${value}${unit}`
                }).join('<br/>')
            }
        }),
        xAxis: categoryAxis(data.months, {
            axisLabel: axisLabel({ interval: 0 })
        }),
        yAxis: [
            valueAxis({
                min: 0,
                max: 8000,
                interval: 2000,
                axisLabel: axisLabel(),
                splitLine: splitLine()
            }),
            valueAxis({
                min: 0,
                max: 100,
                interval: 25,
                axisLabel: axisLabel({ formatter: '{value}%' }),
                splitLine: { show: false }
            })
        ],
        series: (() => {
            const groups = [
                { name: '累计开工计划', data: data.plan, color: '#02CAFF', offset: -BAR_OFFSET },
                { name: '累计已开工', data: data.actual, color: '#2D93FA', offset: BAR_OFFSET }
            ]
            const arr = []
            groups.forEach((g, index) => {
                // 另一组柱的同月数值，用于决定两根柱的 label 谁排上面
                const other = groups[1 - index].data
                arr.push(bar3DSeries({
                    name: g.name,
                    data: g.data,
                    color: g.color,
                    barWidth: BAR_WIDTH,
                    offset: g.offset,
                    label: {
                        color: g.color,
                        fontSize: 10,
                        // 两行数值都对齐到类目中心，上下排列才整齐
                        anchor: 'category',
                        // 两行统一以较高柱顶为基准，行距固定为一行字高
                        peer: dataIndex => other[dataIndex],
                        // 两根并排柱的 label 上下错行：数值大的排上面一行（相等时固定本组在上，避免两个都上移而重叠）
                        offsetY: (raw, top, dataIndex) => {
                            const higher = index === 0
                                ? g.data[dataIndex] >= other[dataIndex]
                                : g.data[dataIndex] > other[dataIndex]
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
                // ECharts 默认空心圆：中间空白，仅橙色描边
                symbol: 'emptyCircle',
                symbolSize: 7,
                label: valueLabel({ color: '#f5a623', formatter: '{c}%' }),
                lineStyle: { color: '#f5a623', width: 2 },
                itemStyle: { color: '#f5a623', borderWidth: 2 },
                z: 5
            })
            return arr
        })()
    }
}
