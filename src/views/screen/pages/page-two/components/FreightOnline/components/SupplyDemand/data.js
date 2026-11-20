import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { capSeries, cylinderImage, highlightImage } from '@/views/screen/utils/pseudo3D'

// 供需运行：3 个统计卡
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

const CYLINDER_STOPS = [
    ['0%', '#3d8ef0'],
    ['20%', '#6dbbff'],
    ['50%', '#a3d4ff'],
    ['80%', '#6dbbff'],
    ['100%', '#3d8ef0']
]

// 立体圆柱柱状图（同区县市统计分析所用 pseudo3D 工具）
export function buildFreightOption(rows) {
    const names = rows.map(item => item.name)
    const values = rows.map(item => item.value)
    return {
        animationDuration: 600,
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
            {
                name: '日均货运量',
                type: 'pictorialBar',
                data: values,
                symbol: cylinderImage(CYLINDER_STOPS),
                symbolSize: [14, '100%'],
                barWidth: 16,
                symbolOffset: [0, 0],
                label: {
                    show: true,
                    position: 'top',
                    distance: 6,
                    color: '#3a5680',
                    fontSize: 12,
                    fontWeight: 700
                },
                z: 2
            },
            capSeries('顶盖', values, 'end', '#a3d4ff', 4),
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
