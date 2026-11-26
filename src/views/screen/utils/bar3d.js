/**
 * 大屏公共伪 3D 柱体（ECharts custom 系列）
 *
 * 造型参考《echarts 3D堆叠柱图》(https://juejin.cn/post/7297094079115427851)：
 * 一根柱子由「左面 + 右面 + 顶面」三块拼成——左右两面以柱心为界各占一半，
 * 顶部两侧向下斜切 OBLIQUE 高度，再用一块菱形顶面盖住切口并凸出一个尖顶；
 * 柱身是「顶部深 → 底部浅」的纵向渐变，左面再叠一层白→透明的同向渐变提亮，顶面用实色。
 * 横向条形图把同一套造型旋转 90°（上下面 + 右端菱形），保证两种方向观感一致。
 *
 * 与原文的唯一差异：原文柱身渐变末端是 3% 透明（深色大屏上等于融进背景），
 * 浅色面板上会直接透白，所以末端换成同色系的浅色（仍是不透明）。
 *
 * 数据约定：每个数据项为 [类目索引, 段顶累计值, 本段原始值, 段底累计值, 是否展示]
 *   - 第 2 维用于定位柱顶（堆叠段传"本段 + 下方累计"，单段柱即自身数值）
 *   - 第 3 维保留原始值，tooltip 用 `params.value[2]`
 *   - 第 5 维为 0 时该点不画（对应数据里的 '-' / null）
 */

import * as echarts from 'echarts/core'
import { lighten, normalizeHex } from './pseudo3D'

// 柱体默认尺寸：正面总宽（左右两面各占一半）/ 顶面斜角高度
export const BAR_3D_SHAPE = {
    barWidth: 30,
    oblique: 4
}

// 数据项维度
export const BAR_3D_VALUE = {
    x: 0,
    top: 1,
    raw: 2,
    base: 3,
    visible: 4
}

const toRgba = (color, alpha = 1) => {
    if (typeof color !== 'string' || color.indexOf('rgb') === 0) return color
    const value = parseInt(normalizeHex(color), 16)
    const r = (value >> 16) & 255
    const g = (value >> 8) & 255
    const b = value & 255
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

// 主色 → 3D 柱配色：柱身自上而下由主色渐变到同色浅色，顶面用主色实色
const paletteCache = {}
export const bar3DPalette = (color = '#2D87FF', bottomMix = 0.42) => {
    const key = `${color}_${bottomMix}`
    if (paletteCache[key]) return paletteCache[key]
    paletteCache[key] = {
        stops: [
            { offset: 0, color: toRgba(color, 1) },
            { offset: 1, color: toRgba(lighten(color, bottomMix), 1) }
        ],
        top: toRgba(color, 1),
        // 纯色模式直接用原色，不走渐变、不带 alpha
        plain: color
    }
    return paletteCache[key]
}

// 左面高光：原文在左面上再叠一层「白 10% → 透明」的纵向渐变，让左右两面分出受光面
const LEFT_HIGHLIGHT_STOPS = [
    { offset: 0, color: 'rgba(255, 255, 255, 0.1)' },
    { offset: 0.1, color: 'rgba(255, 255, 255, 0.1)' },
    { offset: 1, color: 'rgba(155, 155, 155, 0)' }
]

// 纵向渐变：优先走 echarts.graphic.LinearGradient，拿不到时回退对象写法
const verticalGradient = stops => {
    if (echarts && echarts.graphic && echarts.graphic.LinearGradient) {
        return new echarts.graphic.LinearGradient(0, 0, 0, 1, stops)
    }
    return { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: stops }
}

// 入场动画：淡入 + 上浮（柱顶数值等文字元素用）
const enterAnimation = delay => ({
    enterFrom: { style: { opacity: 0 }, y: 16 },
    enterAnimation: { duration: 700, delay }
})

// 柱身生长动画：初始把顶端压到基线，zrender 插值 points 数组，效果与原生柱状图从底部长出一致
const growAnimation = (delay, points) => {
    const shape = { points: points }
    return {
        enterFrom: { shape: shape },
        enterAnimation: { duration: 700, delay }
    }
}

// 保持水平/垂直坐标不变，只把另一端收拢到基线
const collapseY = (points, y) => points.map(point => [point[0], y])
const collapseX = (points, x) => points.map(point => [x, point[1]])

// 字符串百分比宽度（如 '55%'）按类目带宽换算成像素（用相邻类目的坐标差求带宽）
const resolveWidth = (barWidth, api, index, horizontal) => {
    if (typeof barWidth !== 'string' || barWidth.indexOf('%') === -1) return Number(barWidth) || 0
    const prev = api.coord(horizontal ? [0, index] : [index, 0])
    const next = api.coord(horizontal ? [0, index + 1] : [index + 1, 0])
    const band = Math.abs(horizontal ? next[1] - prev[1] : next[0] - prev[0])
    return (band * (parseFloat(barWidth) || 0)) / 100
}

const labelFont = ({ fontSize = 12, fontWeight = 600 } = {}) =>
    `${fontWeight} ${fontSize}px "Microsoft YaHei", sans-serif`

/**
 * 核心工厂：返回 custom 系列的 renderItem
 *
 * @param {Object} options
 * @param {number|string} [options.barWidth] 柱正面总宽，数字为像素，'55%' 为类目带宽占比
 * @param {number} [options.oblique] 顶面斜角高度
 * @param {number} [options.offset] 像素偏移，用于两组柱并排（竖向为水平偏移，横向为垂直偏移）
 * @param {boolean} [options.horizontal] 横向条形图模式
 * @param {Array|Function} [options.palette] 按系列/数据索引取配色：数组按 seriesIndex，函数为 (seriesIndex, dataIndex) => 配色
 * @param {Object} [options.label] 柱顶数值样式，formatter 入参为（原始值, 段顶累计值, 数据索引）
 *   —— 该 renderItem 只服务所属系列，传了 label 就画，无需再判断 seriesIndex
 * @param {boolean} [options.solid] 纯色柱：不叠左面高光，整根柱同一个颜色
 */
export const createBar3DRenderItem = ({
    barWidth = BAR_3D_SHAPE.barWidth,
    oblique = BAR_3D_SHAPE.oblique,
    offset = 0,
    horizontal = false,
    solid = false,
    palette = [bar3DPalette()],
    label = null
} = {}) => {
    // 渐变按配色缓存，避免每帧重建
    const fillCache = new Map()

    const getFill = colorSet => {
        let fill = fillCache.get(colorSet)
        if (!fill) {
            fill = {
                body: verticalGradient(colorSet.stops || []),
                highlight: verticalGradient(LEFT_HIGHLIGHT_STOPS)
            }
            fillCache.set(colorSet, fill)
        }
        return fill
    }

    const resolveColorSet = (seriesIndex, dataIndex) => {
        if (typeof palette === 'function') return palette(seriesIndex, dataIndex) || bar3DPalette()
        return palette[seriesIndex] || palette[0] || bar3DPalette()
    }

    return (params, api) => {
        const index = api.value(BAR_3D_VALUE.x)
        const topValue = api.value(BAR_3D_VALUE.top)
        const rawValue = api.value(BAR_3D_VALUE.raw)
        const baseValue = api.value(BAR_3D_VALUE.base)
        const visible = api.value(BAR_3D_VALUE.visible)

        if (visible === 0) return { type: 'group', children: [] }

        const colorSet = resolveColorSet(params.seriesIndex, params.dataIndex)
        const faceFill = getFill(colorSet)
        // 纯色柱：五个面统一用原色（hex），不走渐变、不带 alpha
        const solidFill = colorSet.plain || colorSet.top
        const half = resolveWidth(barWidth, api, index, horizontal) / 2
        const delay = 60 + params.dataIndex * 40
        const children = []

        // 柱体两端坐标：竖向看 y，横向看 x
        const basePoint = api.coord(horizontal ? [baseValue, index] : [index, baseValue])
        const topPoint = api.coord(horizontal ? [topValue, index] : [index, topValue])
        // 类目中心线：竖向是 x，横向是 y
        const centerPoint = api.coord(horizontal ? [0, index] : [index, 0])
        const center = (horizontal ? centerPoint[1] : centerPoint[0]) + offset

        if (!horizontal) {
            const topY = topPoint[1]
            const baseY = basePoint[1]

            if (baseY - topY > 0.4) {
                const leftPoints = [
                    [center - half, topY - oblique],
                    [center - half, baseY],
                    [center, baseY],
                    [center, topY]
                ]
                const rightPoints = [
                    [center, topY],
                    [center, baseY],
                    [center + half, baseY],
                    [center + half, topY - oblique]
                ]
                const topPoints = [
                    [center, topY],
                    [center + half, topY - oblique],
                    [center, topY - oblique * 2],
                    [center - half, topY - oblique]
                ]

                children.push({
                    // 左面：柱心左侧一半，顶部左下角被斜切
                    type: 'polygon',
                    shape: { points: leftPoints },
                    style: { fill: solid ? solidFill : faceFill.body },
                    ...growAnimation(delay, collapseY(leftPoints, baseY))
                })

                // 纯色模式不叠高光，整根柱保持同一个颜色
                if (!solid) {
                    children.push({
                        // 左面高光：同形状再叠一层白→透明，做出受光面
                        type: 'polygon',
                        shape: { points: leftPoints },
                        style: { fill: faceFill.highlight },
                        ...growAnimation(delay, collapseY(leftPoints, baseY))
                    })
                }

                children.push(
                    {
                        // 右面：柱心右侧一半，顶部右上角被斜切
                        type: 'polygon',
                        shape: { points: rightPoints },
                        style: { fill: solid ? solidFill : faceFill.body },
                        ...growAnimation(delay, collapseY(rightPoints, baseY))
                    },
                    {
                        // 顶面：盖住左右两面的斜切口，并向上凸出一个尖顶
                        type: 'polygon',
                        shape: { points: topPoints },
                        style: { fill: solid ? solidFill : colorSet.top },
                        ...growAnimation(delay, collapseY(topPoints, baseY))
                    }
                )
            }
        } else {
            const topX = topPoint[0]
            const baseX = basePoint[0]

            if (topX - baseX > 0.4) {
                const upperPoints = [
                    [baseX, center - half],
                    [topX - oblique, center - half],
                    [topX, center],
                    [baseX, center]
                ]

                const lowerPoints = [
                    [baseX, center],
                    [topX, center],
                    [topX - oblique, center + half],
                    [baseX, center + half]
                ]
                const endPoints = [
                    [topX, center],
                    [topX - oblique, center + half],
                    [topX - oblique * 2, center],
                    [topX - oblique, center - half]
                ]

                children.push({
                    // 上面：柱心上侧一半，右端上部被斜切
                    type: 'polygon',
                    shape: { points: upperPoints },
                    style: { fill: solid ? solidFill : faceFill.body },
                    ...growAnimation(delay, collapseX(upperPoints, baseX))
                })

                if (!solid) {
                    children.push({
                        // 上面高光
                        type: 'polygon',
                        shape: { points: upperPoints },
                        style: { fill: faceFill.highlight },
                        ...growAnimation(delay, collapseX(upperPoints, baseX))
                    })
                }

                children.push(
                    {
                        // 下面：柱心下侧一半，右端下部被斜切
                        type: 'polygon',
                        shape: { points: lowerPoints },
                        style: { fill: solid ? solidFill : faceFill.body },
                        ...growAnimation(delay, collapseX(lowerPoints, baseX))
                    },
                    {
                        // 端面：盖住上下两面的斜切口，并向右凸出一个尖角
                        type: 'polygon',
                        shape: { points: endPoints },
                        style: { fill: solid ? solidFill : colorSet.top },
                        ...growAnimation(delay, collapseX(endPoints, baseX))
                    }
                )
            }
        }

        if (label) {
            const formatter = label.formatter
            const text = typeof formatter === 'function' ? formatter(rawValue, topValue, params.dataIndex) : topValue
            if (text !== '' && text !== null && text !== undefined) {
                const distance = label.distance === undefined ? 6 : label.distance
                // offsetY：并排柱的数值上下错行，避免两个 label 叠在一起（横向时作用于 x）
                const offsetY = typeof label.offsetY === 'function'
                    ? Number(label.offsetY(rawValue, topValue, params.dataIndex)) || 0
                    : Number(label.offsetY) || 0
                // peer：并排柱另一组同月数值；两行都以较高柱顶为基准，行间距才固定且紧凑
                let labelBaseY = topPoint[1]
                if (!horizontal && typeof label.peer === 'function') {
                    const peerValue = Number(label.peer(params.dataIndex))
                    if (!isNaN(peerValue)) {
                        labelBaseY = Math.min(labelBaseY, api.coord([index, peerValue])[1])
                    }
                }
                children.push({
                    type: 'text',
                    style: {
                        // anchor: 'category' 时对齐到类目中心（并排柱的数值可以上下居中排列）
                        x: horizontal
                            ? topPoint[0] + oblique * 2 + distance + offsetY
                            : (label.anchor === 'category' ? center - offset : center),
                        y: horizontal ? center : labelBaseY - oblique * 2 - distance + offsetY,
                        text: `${text}`,
                        fill: label.color || '#3a4a6b',
                        font: labelFont(label),
                        align: horizontal ? 'left' : 'center',
                        verticalAlign: horizontal ? 'middle' : 'bottom'
                    },
                    ...enterAnimation(delay + 80)
                })
            }
        }

        return { type: 'group', children }
    }
}

/**
 * 生成一个 3D 柱 custom 系列（单色柱 / 按索引变色 / 堆叠段都用它）
 *
 * @param {Object} options
 * @param {string} options.name 系列名
 * @param {Array} options.data 数值数组，'-'/null/NaN 表示该点不画
 * @param {string} [options.color] 主色
 * @param {Array} [options.colors] 按数据索引取色（优先于 color）
 * @param {Array} [options.base] 堆叠：每点的段底累计值
 * @param {number|string} [options.barWidth] 柱宽，像素或 '55%'
 * @param {number} [options.oblique] 顶面斜角高度
 * @param {number} [options.offset] 像素偏移（并排柱）
 * @param {boolean} [options.horizontal] 横向条形图模式
 * @param {Object|false} [options.label] 柱顶数值配置（formatter 入参为原始值 / 段顶累计值 / 数据索引）
 * @param {boolean} [options.solid] 纯色柱（不做柱身渐变、不叠侧光）
 * @param {number} [options.z] 层级
 * @param {string} [options.legendColor] 图例与 tooltip 的圆点颜色，默认取 color
 * @param {Object} [options.seriesTooltip] 系列级 tooltip 配置（如 { show: false }）
 */
export const bar3DSeries = ({
    name,
    data = [],
    color = '#2D87FF',
    colors = null,
    base = null,
    barWidth = BAR_3D_SHAPE.barWidth,
    oblique = BAR_3D_SHAPE.oblique,
    offset = 0,
    horizontal = false,
    solid = false,
    label = false,
    z = 2,
    legendColor = null,
    seriesTooltip = null
} = {}) => {
    const isValid = value => typeof value === 'number' && !isNaN(value)
    const rows = data.map((value, index) => {
        const valid = isValid(value)
        const bottom = valid && base && isValid(base[index]) ? base[index] : 0
        return [index, valid ? bottom + value : 0, valid ? value : '-', bottom, valid ? 1 : 0]
    })

    const renderItem = createBar3DRenderItem({
        barWidth,
        oblique,
        offset,
        horizontal,
        solid,
        // 纯色模式把渐变两端收成同一个颜色
        palette: (seriesIndex, dataIndex) =>
            bar3DPalette(colors ? (colors[dataIndex] || colors[0]) : color, solid ? 0 : undefined),
        label
    })

    return {
        name,
        type: 'custom',
        encode: horizontal ? { x: 1, y: 0 } : { x: 0, y: 1 },
        data: rows,
        renderItem,
        itemStyle: { color: legendColor || (colors ? colors[0] : color) },
        z,
        ...(seriesTooltip ? { tooltip: seriesTooltip } : {})
    }
}
