/**
 * 3D 饼图 series builder（echarts-gl surface + parametricEquation）。
 * 由 Pie3DChart 与 RegionChart 共用。
 *
 * 设计要点：
 * - 每个扇形一个参数曲面（参考 ECharts GL 3D 饼图方案），替代旧的「外壁/内壁/顶面/端盖」多 surface 拼装。
 * - 不使用透明辅助环（mouseoutSeries）：所有扇形保持不透明；悬浮不放大、不位移，扇形保持原位。
 * - 交互刷新只提交 series，不覆盖 grid3D.viewControl，用户拖动后的旋转视角不会被重置。
 */
const TAU = Math.PI * 2

/**
 * 生成扇形的曲面参数方程。
 * @param {number} startRatio 起始占比 0~1
 * @param {number} endRatio 结束占比 0~1（可略微超过 1 以覆盖相邻扇形的接缝）
 * @param {boolean} isSelected 是否选中（沿半径方向弹出）
 * @param {boolean} isHovered 是否高亮（保留入参以兼容调用；当前悬浮不放大）
 * @param {number} k 内孔系数，k=(1-innerRadius)/(1+innerRadius)
 * @param {number} height 柱高，z 从 0 拉伸到 height
 * @param {number} progress 生长进度 0~1：同时缩放半径与柱高，用于入场动画的起始态
 */
export function getParametricEquation(startRatio, endRatio, isSelected, isHovered, k, height = 0.4, progress = 1) {
    const midRatio = (startRatio + endRatio) / 2
    const startRadian = startRatio * TAU
    const endRadian = endRatio * TAU
    const midRadian = midRatio * TAU

    // 只有一个完整扇形时，不做选中弹出
    if (startRatio === 0 && endRatio === 1) isSelected = false

    const grow = typeof progress === 'number' && progress >= 0 ? progress : 1
    const offsetX = (isSelected ? Math.cos(midRadian) * 0.1 : 0) * grow
    const offsetY = (isSelected ? Math.sin(midRadian) * 0.1 : 0) * grow
    const hoverRate = 1 // 悬浮时保持原位，不做放大/外扩（isHovered 仅保留兼容性）
    const h = (typeof height === 'number' && height >= 0 ? height : 0.4) * grow
    // 外半径归一化为 1，内半径归一化为 innerRadius，避免超出 axis 的 [-1, 1]
    const scale = 1 / (1 + k)

    const radius = v => (1 + Math.cos(v) * k) * scale * grow
    const angle = u => (u < startRadian ? startRadian : u > endRadian ? endRadian : u)
    // z 基准映射：参考方案用 [-1, 1]，这里平移到 [0, h] 以贴合调用方的 zAxis3D [0, 1]
    const baseZ = v => (Math.sin(v) > 0 ? h : 0)
    const capZ = u => ((Math.sin(u) + 1) * h) / 2

    return {
        u: { min: -Math.PI, max: Math.PI * 3, step: Math.PI / 32 },
        v: { min: 0, max: TAU, step: Math.PI / 20 },
        x: (u, v) => offsetX + Math.cos(angle(u)) * radius(v) * hoverRate,
        y: (u, v) => offsetY + Math.sin(angle(u)) * radius(v) * hoverRate,
        // v∈(0,π) 为顶面，v∈(π,2π) 为底面；u 越过扇区两端时用 sin(u) 封住径向切面
        z: (u, v) => {
            if (u < -Math.PI * 0.5) return capZ(u)
            if (u > Math.PI * 2.5) return capZ(u)
            return baseZ(v)
        }
    }
}

/**
 * 生成 3D 饼图 series。保持旧接口：buildPie3DSeries(data, options)
 * @param {Array} data [{ name, value, color }]
 * @param {Object} options innerRadius / step / overlap / minHeight / maxHeight
 */
export function buildPie3DSeries(data, options = {}) {
    const {
        innerRadius = 0.62,
        overlap = 0.02,
        minHeight = 0.16,
        maxHeight = 0.48
    } = options
    const radius = Math.max(0, Math.min(innerRadius, 0.95))
    const k = (1 - radius) / (1 + radius)
    // ratioValue 可单独控制扇区占比，value 仍用于 tooltips / 外部展示
    const getRatioValue = item => Number(item.ratioValue === undefined ? item.value : item.ratioValue) || 0
    const total = data.reduce((sum, item) => sum + getRatioValue(item), 0)
    const maxValue = Math.max(...data.map(getRatioValue), 1)
    const overlapRatio = overlap / TAU

    let startValue = 0
    return data.map((item, index) => {
        const value = getRatioValue(item)
        const startRatio = total ? startValue / total : 0
        const endValue = startValue + value
        const endRatio = total ? Math.min(1, endValue / total + overlapRatio) : 0
        const height = minHeight + (value / maxValue) * (maxHeight - minHeight)
        startValue = endValue

        const seriesItem = {
            id: `pie3d-${index}`,
            name: item.name,
            type: 'surface',
            parametric: true,
            wireframe: { show: false },
            shading: 'lambert',
            itemStyle: {
                color: item.color,
                opacity: 1,
                shininess: 40,
                reflectivity: 0.3
            },
            // 供 addPie3DListener 重算参数方程使用
            pieData: {
                ...item,
                value,
                startRatio,
                endRatio,
                height
            },
            pieStatus: { selected: false, hovered: false, k }
        }
        seriesItem.parametricEquation = getParametricEquation(
            startRatio, endRatio, false, false, k, height
        )
        return seriesItem
    })
}

/**
 * 3D 饼图完整 option。Pie3DChart 与 RegionChart 共用，避免两处各维护一份
 * grid3D / 坐标轴配置，导致其中一处漏掉居中或视口修复。
 *
 * 默认值取自 Pie3DChart 已调好的视觉参数：饼图只占 z=0~0.48，
 * z 轴用 [-1, 0.34] 把形体抬到坐标箱中部，配合 alpha=40 不会顶部留白或底部溢出。
 */
export function buildPie3DOption(data, options = {}) {
    const {
        distance = 150,
        alpha = 40,
        unit = 'km',
        percentDigits = 2,
        innerRadius = 0.62,
        overlap = 0.02,
        minHeight = 0.16,
        maxHeight = 0.48,
        boxHeight = 40,
        zAxisMin = -1,
        zAxisMax = 0.34
    } = options
    const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0)

    return {
        animationDuration: 800,
        animationDurationUpdate: 600,
        animationEasingUpdate: 'cubicOut',
        tooltip: {
            formatter: e => {
                const item = data.find(d => d.name === e.seriesName) || {}
                const value = Number(item.value) || 0
                const percent = item.percent || (total ? ((value / total) * 100).toFixed(percentDigits) : (0).toFixed(percentDigits))
                return `${e.marker}${e.seriesName}<br />${value}${unit ? ' ' + unit : ''} ${percent}%`
            }
        },
        xAxis3D: { min: -1, max: 1 },
        yAxis3D: { min: -1, max: 1 },
        zAxis3D: { min: zAxisMin, max: zAxisMax },
        grid3D: {
            show: false,
            boxHeight,
            top: '0%',
            left: '0%',
            width: '100%',
            height: '100%',
            viewControl: {
                rotateSensitivity: [1, 0],
                zoomSensitivity: 0,
                distance,
                panSensitivity: 0,
                alpha,
                beta: 0,
                autoRotate: false
            }
        },
        light: {
            main: { intensity: 2, shadow: false, alpha: 90, beta: 0, color: '#fff' },
            ambient: { intensity: 0.8 }
        },
        series: buildPie3DSeries(data, { innerRadius, overlap, minHeight, maxHeight })
    }
}

/**
 * 绑定 click 选中交互（悬浮不改变扇形位置或大小，故不监听 mouseover / globalout）。
 * - click 选中单选（径向弹出）、再次点击取消
 * - 刷新只提交 series，避免 setOption 把 viewControl.alpha / beta 重置回初始视角
 * @param {Object} myChart echarts 实例
 * @param {Object} option 当前图表配置（series 由 buildPie3DSeries 生成）
 * @param {Object} handlers { click(pieData, index, isSelected) }
 */
export function addPie3DListener(myChart, option, handlers = {}) {
    if (!myChart || !option || !Array.isArray(option.series)) return
    const { click } = handlers
    let selectedIndex = -1

    // 同时清理旧版本可能绑定过的悬浮监听
    myChart.off('click')
    myChart.off('mouseover')
    myChart.off('globalout')

    const isPie = index => {
        const s = option.series[index]
        return !!s && !!s.pieData
    }

    const rebuild = (index, isSelected) => {
        const s = option.series[index]
        if (!isPie(index)) return
        s.parametricEquation = getParametricEquation(
            s.pieData.startRatio, s.pieData.endRatio,
            isSelected, false, s.pieStatus.k, s.pieData.height
        )
        s.pieStatus.selected = isSelected
        s.pieStatus.hovered = false
    }

    const commit = () => myChart.setOption({ series: option.series })

    myChart.on('click', params => {
        const index = params.seriesIndex
        if (!isPie(index)) return
        const isSelected = !option.series[index].pieStatus.selected
        if (selectedIndex >= 0 && selectedIndex !== index && isPie(selectedIndex)) {
            rebuild(selectedIndex, false)
        }
        rebuild(index, isSelected)
        selectedIndex = isSelected ? index : -1
        commit()
        if (typeof click === 'function') click(option.series[index].pieData, index, isSelected)
    })
}

/**
 * 3D 饼图入场动画（从中心展开）。
 *
 * echarts-gl 的 surface 没有「从无到有」的入场动画，但它支持顶点形变：
 * SurfaceView 每次 render 会把上一帧的网格留作 prevSurfaceMesh，只要顶点数一致、
 * series 上开着 animation 且 animationDurationUpdate > 0，就会用 prevPosition → position
 * 把顶点插值过去（见 echarts-gl 的 updateVertexAnimation）。
 *
 * 所以做法是两步：
 *   1) 先把所有扇形按 progress 压到很小的比例（半径、柱高同时缩小）并关掉动画，
 *      让这一帧瞬间落到「初始态」，成为下一次渲染的 prevSurfaceMesh；
 *   2) 下一帧提交真实的参数方程并打开动画，顶点就从这个初始态展开到目标位置。
 * 两次的 u/v 采样步长没变（顶点数一致），形变才会生效。
 *
 * @param {Object} chart echarts 实例
 * @param {Array} series 当前 option 的 series（含 pieData / parametricEquation）
 * @param {Object} [options] duration / easing / settleDuration / progress
 * @returns {Function} 取消函数：组件销毁或下一次播放前调用
 */
export function playPie3DEnter(chart, series, options = {}) {
    const {
        duration = 700,
        easing = 'cubicOut',
        // 弹回 ECharts 默认的更新时长，避免点击扇形的弹出过渡被拖慢
        settleDuration = 300,
        progress = 0.15
    } = options
    const pies = (Array.isArray(series) ? series : []).filter(item => item && item.pieData && item.pieStatus)
    if (!chart || !pies.length) return () => {}

    // 1) 初始态：半径与柱高按 progress 收缩，且本帧不做动画
    chart.setOption({
        series: pies.map(item => ({
            id: item.id,
            animation: false,
            parametricEquation: getParametricEquation(
                item.pieData.startRatio, item.pieData.endRatio,
                item.pieStatus.selected, false, item.pieStatus.k,
                item.pieData.height, progress
            )
        }))
    })

    let settleTimer = null
    const raf = requestAnimationFrame(() => {
        // 2) 目标态：打开更新动画，echarts-gl 会把顶点从初始态插值过来
        chart.setOption({
            series: pies.map(item => ({
                id: item.id,
                animation: true,
                animationDurationUpdate: duration,
                animationEasingUpdate: easing,
                parametricEquation: item.parametricEquation
            }))
        })
        settleTimer = setTimeout(() => {
            settleTimer = null
            if (!chart.getZr || chart.isDisposed()) return
            chart.setOption({
                series: pies.map(item => ({ id: item.id, animationDurationUpdate: settleDuration }))
            })
        }, duration + 80)
    })

    return () => {
        cancelAnimationFrame(raf)
        if (settleTimer) clearTimeout(settleTimer)
        settleTimer = null
    }
}
