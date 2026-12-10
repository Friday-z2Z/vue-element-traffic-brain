import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

const BAR_OFFSET = 8
const BAR_WIDTH = 14

/** 图例口径（沿用原骨架的年份文案，与模板图例「2026年 / 2025年」一致） */
export const SERIES_LABEL = {
    current: '2026年',
    previous: '2025年'
}

/**
 * 构建从业人员柱状图配置
 * @param {Object} model { categories, current, previous }
 *   previous 为空时只画一组柱，不伪造同期数据
 */
export function buildOption(model = {}) {
    const categories = (model.categories && model.categories.length) ? model.categories : []
    const groups = [
        { name: SERIES_LABEL.current, data: model.current || [], color: '#2D93FA', offset: -BAR_OFFSET },
        { name: SERIES_LABEL.previous, data: model.previous || [], color: '#FF9A3D', offset: BAR_OFFSET }
    ].filter(group => Array.isArray(group.data) && group.data.length)

    return {
        grid: grid({ left: 4, right: 8, top: 34, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            formatter: params => params.map(item => {
                const value = Array.isArray(item.value) ? item.value[2] : item.value
                return `${item.marker}${item.seriesName}：${value}千人`
            }).join('<br/>')
        }),
        xAxis: categoryAxis(categories, {
            axisLabel: axisLabel({ interval: 0, fontSize: 13 })
        }),
        yAxis: valueAxis({
            min: 0,
            name: '千人',
            nameTextStyle: {
                color: '#4a5b7d',
                fontSize: 12,
                padding: [0, 0, 0, -28]
            },
            axisLabel: axisLabel({ fontSize: 12 }),
            splitLine: splitLine()
        }),
        series: groups.map((group, index) => {
            // 只有一组时不比较高低，标签统一上移
            const other = groups.length > 1 ? groups[1 - index].data : null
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
                    peer: other ? dataIndex => other[dataIndex] : undefined,
                    offsetY: other
                        ? (raw, top, dataIndex) => {
                            const higher = index === 0
                                ? group.data[dataIndex] >= other[dataIndex]
                                : group.data[dataIndex] > other[dataIndex]
                            return higher ? -10 : 0
                        }
                        : () => -10
                }
            })
        })
    }
}
