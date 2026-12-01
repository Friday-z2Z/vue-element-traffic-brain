import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

// 提箱单申报完成率分析：12 个月数据
const monthly = [
    { name: '1月', value: 2250 },
    { name: '2月', value: 2050 },
    { name: '3月', value: 3000 },
    { name: '4月', value: 3300 },
    { name: '5月', value: 3050 },
    { name: '6月', value: 2200 },
    { name: '7月', value: 2000 },
    { name: '8月', value: 3250 },
    { name: '9月', value: 1950 },
    { name: '10月', value: 2950 },
    { name: '11月', value: 3000 },
    { name: '12月', value: 2780 }
]

export const monthlyRows = monthly

// 电子提箱单口径：与流量流向共用月份，数值单独派生，切换时图表与统计同步变化
export const billRows = monthly.map((item, index) => ({
    ...item,
    value: [1620, 1480, 2180, 2360, 2140, 1560, 1420, 2280, 1380, 2080, 2160, 1960][index]
}))

// 立体 3D 柱（统一走 utils/bar3d）
export function buildBarOption(rows, color = '#2F6BFF') {
    const names = rows.map(item => item.name)
    const values = rows.map(item => item.value)
    return {
        animationDuration: 600,
        tooltip: tooltip({
            axisPointer: { type: 'shadow' },
            formatter: params => {
                const item = params.find(p => p.value && p.value[4] === 1)
                if (!item) return ''
                return `${item.axisValue}<br />${item.marker}${item.value[2]} 次`
            }
        }),
        grid: grid({ left: 2, right: 6, top: 20, bottom: 0 }),
        xAxis: categoryAxis(names, {
            axisLabel: axisLabel({ fontSize: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: 4000,
            interval: 1000,
            axisLabel: axisLabel({ fontSize: 12 }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            bar3DSeries({
                name: '申报完成数',
                data: values,
                color,
                barWidth: 18,
                label: { color: '#2F6BFF' }
            })
        ]
    }
}
