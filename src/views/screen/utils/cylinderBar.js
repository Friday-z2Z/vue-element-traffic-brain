/**
 * 伪 3D 圆柱柱状图（pictorialBar）公共组装。
 *
 * 一根柱子由 4 个系列叠出来：柱身（横向渐变，两侧深中间亮）+ 顶盖 + 底盖 + 高光，
 * 配色、尺寸、动画节奏统一收敛在这里，各页面只需给 name / data / tone / label。
 *
 * 动画分两层：
 * - 这里给每个系列带上 entryAnimation()（入场 + 更新同一节奏）；
 * - 「从基线生长」由 mixins/cylinderBar 的 renderBarChart() 实现——
 *   pictorialBar 的原生入场动画是从元素中心放大，不是长出来，必须走更新动画。
 */
import { entryAnimation } from '@/views/screen/utils/chartOption'
import { capSeries, cylinderImage, highlightImage } from '@/views/screen/utils/pseudo3D'

// 柱身横向渐变：两侧深、中间亮
export const cylinderStops = (dark, mid, light) => [
    ['0%', dark],
    ['20%', mid],
    ['50%', light],
    ['80%', mid],
    ['100%', dark]
]

// 常用配色：柱身渐变 + 顶盖 / 底盖颜色
export const CYLINDER_TONES = {
    // 标准蓝：区县市统计分析、注册地分析、城际客运分析、区县道路里程占比
    blue: {
        stops: cylinderStops('#0F68D6', '#2793FF', '#6DBBFF'),
        capTop: '#6DBBFF',
        capBottom: '#0F68D6'
    },
    // 浅蓝：注册地分析
    sky: {
        stops: cylinderStops('#3D8EF0', '#6DBBFF', '#A3D4FF'),
        capTop: '#A3D4FF',
        capBottom: '#3D8EF0'
    },
    // 橙色：预算执行超预警
    orange: {
        stops: cylinderStops('#D87820', '#F4A24A', '#FFD08A'),
        capTop: '#FFD08A',
        capBottom: '#D87820'
    }
}

// 柱体默认尺寸：柱宽 / 占位宽（决定柱间距）
export const CYLINDER_SHAPE = { width: 14, barWidth: 16 }

/**
 * 一组圆柱柱体：柱身 + 顶盖 + 底盖。
 *
 * @param {Object} options
 * @param {string} options.name 系列名（tooltip 用）
 * @param {Array} options.data 数值数组，'-'/null 表示该点不画
 * @param {Object} [options.tone] 配色，见 CYLINDER_TONES
 * @param {Object} [options.label] 柱顶数值样式（传 valueLabel(...) 的结果）
 * @param {boolean} [options.bottomCap=true] 是否画底盖
 * @param {number} [options.width] 柱宽
 * @param {number} [options.barWidth] 占位宽
 * @param {number} [options.z=2] 柱身层级
 */
export const cylinderBarSeries = ({
    name,
    data,
    tone = CYLINDER_TONES.blue,
    label = null,
    bottomCap = true,
    width = CYLINDER_SHAPE.width,
    barWidth = CYLINDER_SHAPE.barWidth,
    z = 2
}) => {
    const anim = entryAnimation()
    const series = [
        {
            name,
            type: 'pictorialBar',
            data,
            symbol: cylinderImage(tone.stops),
            symbolSize: [width, '100%'],
            barWidth,
            symbolOffset: [0, 0],
            ...(label ? { label } : {}),
            ...anim,
            z
        },
        { ...capSeries(`${name}顶盖`, data, 'end', tone.capTop, z + 2), ...anim }
    ]
    if (bottomCap) series.push({ ...capSeries(`${name}底盖`, data, 'start', tone.capBottom, z), ...anim })
    return series
}

// 高光层：中心亮、两侧衰减，叠在柱身之上
export const cylinderHighlight = ({
    data,
    width = CYLINDER_SHAPE.width,
    barWidth = CYLINDER_SHAPE.barWidth,
    z = 3
}) => ({
    name: '高光',
    type: 'pictorialBar',
    data,
    symbol: highlightImage(),
    symbolSize: [width, '100%'],
    barWidth,
    symbolOffset: [0, 0],
    barGap: '-100%',
    tooltip: { show: false },
    ...entryAnimation(),
    z
})
