import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

export const employmentCategories = ['公路', '运输', '港航', '机动车', '交建']

// 各运输方式从业人员总数（千人）
export const employmentSeries = {
    current: [22, 58, 22, 28, 45],
    previous: [36, 49, 27, 31, 36]
}

const BAR_OFFSET = 8
const BAR_WIDTH = 14

export function buildOption() {
    return {
        grid: grid({ left: 4, right: 8, top: 34, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            formatter: params => params.map(item => {
                const value = Array.isArray(item.value) ? item.value[2] : item.value
                return `${item.marker}${item.seriesName}：${value}千人`
            }).join('<br/>')
        }),
        xAxis: categoryAxis(employmentCategories, {
            axisLabel: axisLabel({ interval: 0, fontSize: 13 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: 80,
            interval: 20,
            name: '千人',
            nameTextStyle: {
                color: '#4a5b7d',
                fontSize: 12,
                padding: [0, 0, 0, -28]
            },
            axisLabel: axisLabel({ fontSize: 12 }),
            splitLine: splitLine()
        }),
        series: (() => {
            const groups = [
                { name: '2026年', data: employmentSeries.current, color: '#2D93FA', offset: -BAR_OFFSET },
                { name: '2025年', data: employmentSeries.previous, color: '#FF9A3D', offset: BAR_OFFSET }
            ]

            return groups.map((group, index) => {
                const other = groups[1 - index].data
                return bar3DSeries({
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
                        offsetY: (raw, top, dataIndex) => {
                            const higher = index === 0
                                ? group.data[dataIndex] >= other[dataIndex]
                                : group.data[dataIndex] > other[dataIndex]
                            return higher ? -10 : 0
                        }
                    }
                })
            })
        })()
    }
}
