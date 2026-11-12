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

const axisLabel = { color: '#4a5b7d', fontSize: 11 }

// 把主色按比例调暗（用于左侧面）
const darken = (hex, ratio) => {
    const n = parseInt(hex.slice(1), 16)
    const r = Math.round(((n >> 16) & 255) * (1 - ratio))
    const g = Math.round(((n >> 8) & 255) * (1 - ratio))
    const b = Math.round((n & 255) * (1 - ratio))
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
}

// 柱身：左侧面（左半）用主色调暗、右侧面（右半）用主色，
// 且右半从上到下由主色渐变到 20% 透明度；中间一条明显分割线。
// 顶部菱形切面已拆成独立 pictorialBar 系列（见 cubeTop），避免矮柱被压扁看不见。
const cubeImage = (color) => {
    const dark = darken(color, 0.10)
    const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="100" viewBox="0 0 14 100" preserveAspectRatio="none">',
        '<defs>',
        '<linearGradient id="side" x1="0" y1="0" x2="0" y2="1">',
        `<stop offset="0%" stop-color="${color}" stop-opacity="1"/>`,
        `<stop offset="100%" stop-color="${color}" stop-opacity="0.6"/>`,
        '</linearGradient>',
        '</defs>',
        // 左半（左侧面）：主色调暗
        `<path d="M0,0 L7,0 L7,100 L0,100 Z" fill="${dark}"/>`,
        // 右半（右侧面）：主色 → 20% 透明
        '<path d="M7,0 L14,0 L14,100 L7,100 Z" fill="url(#side)"/>',
        '</svg>'
    ].join('')
    return `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

// 柱身：每根柱一个 symbol，宽度固定像素、高度 '100%' 按该数值对应的柱高精确拉伸。
// pictorialBar 不会自动分配并排槽位，用 symbolOffset 手动把两组柱左右错开。
const cubeBar = (name, data, color, offset) => ({
    name,
    type: 'pictorialBar',
    data,
    symbol: cubeImage(color),
    symbolSize: [12, '100%'],
    barWidth: 14,
    symbolOffset: [offset, 0],
    z: 2
})

// 顶部菱形切面：独立 series、symbolSize 固定像素，不随柱高缩放，矮柱也清晰可见。
// 对应博客「pictorialBar + symbol:'diamond'」写法；用 barGap:'-100%' 让其与对应的柱身
// 系列重叠到同一槽位（series 顺序为 柱身计划/顶面计划/柱身实际/顶面实际），
// 否则多个 pictorialBar 会被并排分配到不同槽位，菱形就偏出柱身。
const cubeTop = (name, data, color, offset) => ({
    name,
    type: 'pictorialBar',
    data,
    symbol: 'diamond',
    symbolSize: [12, 9],
    symbolPosition: 'end',
    symbolOffset: [offset, '-50%'],
    barWidth: 14,
    barGap: '-100%',
    itemStyle: { color },
    tooltip: { show: false },
    z: 3
})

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
        grid: {
            left: 0,
            right: 0,
            top: 20,
            bottom: 0,
            containLabel: true
        },
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#b9d3f5',
            textStyle: { color: '#424f6a', fontSize: 12 }
        },
        xAxis: {
            type: 'category',
            data: data.months,
            axisLine: { lineStyle: { color: '#a9c6ee' }},
            axisTick: { show: false },
            axisLabel: { ...axisLabel, interval: 0 }
        },
        yAxis: [
            {
                type: 'value',
                min: 0,
                max: 8000,
                interval: 2000,
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel,
                splitLine: { lineStyle: { color: 'rgba(150, 183, 232, 0.28)', type: 'dashed' }}
            },
            {
                type: 'value',
                min: 0,
                max: 100,
                interval: 25,
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { ...axisLabel, formatter: '{value}%' },
                splitLine: { show: false }
            }
        ],
        series: (() => {
            const groups = [
                { name: '累计开工计划', data: data.plan, color: '#02CAFF', offset: -8 },
                { name: '累计已开工', data: data.actual, color: '#2D93FA', offset: 8 }
            ]
            const arr = []
            groups.forEach(g => {
                arr.push(cubeBar(g.name, g.data, g.color, g.offset))
                // 菱形顶面直接用主色
                arr.push(cubeTop(g.name, g.data, g.color, g.offset))
            })
            arr.push({
                name: '累计完成率',
                type: 'line',
                yAxisIndex: 1,
                data: data.rate,
                // ECharts 默认空心圆：中间空白，仅橙色描边
                symbol: 'emptyCircle',
                symbolSize: 7,
                lineStyle: { color: '#f5a623', width: 2 },
                itemStyle: { color: '#f5a623', borderWidth: 2 },
                z: 5
            })
            return arr
        })()
    }
}
