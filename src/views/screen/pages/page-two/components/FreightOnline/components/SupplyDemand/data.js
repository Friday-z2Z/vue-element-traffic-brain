import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { CYLINDER_TONES, cylinderBarSeries, cylinderHighlight } from '@/views/screen/utils/cylinderBar'

// 注册地分析：3 个统计卡
export const supplyStats = [
    { key: 'index', label: '运价指数', value: '104.6', unit: '点' },
    { key: 'empty', label: '空驶率', value: '21.4', unit: '%' },
    { key: 'turnover', label: '单车月均周转', value: '12.8', unit: '次' }
]

// 按区县日均货运量（万吨）
export const freightRows = [
    { name: '海曙区', value: 6.8 },
    { name: '鄞州区', value: 5.3 },
    { name: '镇海区', value: 4.8 },
    { name: '江北区', value: 3.9 },
    { name: '北仑区', value: 3.2 },
    { name: '奉化区', value: 2.9 },
    { name: '余姚市', value: 2.3 },
    { name: '慈溪市', value: 1.8 },
    { name: '宁海县', value: 1.4 },
    { name: '象山县', value: 1.3 }
]

// 立体圆柱柱状图（复用 utils/cylinderBar 公共柱体组装）
export function buildFreightOption(rows) {
    const names = rows.map(item => item.name)
    const values = rows.map(item => item.value)
    return {
        grid: grid({ left: 2, right: 4, top: 20, bottom: 0 }),
        tooltip: tooltip({
            axisPointer: { type: 'shadow' },
            formatter: params => `${params[0].axisValue}<br />${params[0].value} 万吨`
        }),
        xAxis: categoryAxis(names, {
            axisLabel: axisLabel({ fontSize: 11, rotate: 35, margin: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: 7,
            interval: 1,
            axisLabel: axisLabel({ fontSize: 11 }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            ...cylinderBarSeries({
                name: '日均货运量',
                data: values,
                tone: CYLINDER_TONES.sky,
                label: valueLabel({ color: '#3a5680', fontWeight: 700, distance: 6 })
            }),
            cylinderHighlight({ data: values })
        ]
    }
}
