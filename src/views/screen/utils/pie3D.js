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
 */
export function getParametricEquation(startRatio, endRatio, isSelected, isHovered, k, height = 0.4) {
    const midRatio = (startRatio + endRatio) / 2
    const startRadian = startRatio * TAU
    const endRadian = endRatio * TAU
    const midRadian = midRatio * TAU

    // 只有一个完整扇形时，不做选中弹出
    if (startRatio === 0 && endRatio === 1) isSelected = false

    const offsetX = isSelected ? Math.cos(midRadian) * 0.1 : 0
    const offsetY = isSelected ? Math.sin(midRadian) * 0.1 : 0
    const hoverRate = 1 // 悬浮时保持原位，不做放大/外扩（isHovered 仅保留兼容性）
    const h = typeof height === 'number' && height >= 0 ? height : 0.4
    // 外半径归一化为 1，内半径归一化为 innerRadius，避免超出 axis 的 [-1, 1]
    const scale = 1 / (1 + k)

    const radius = v => (1 + Math.cos(v) * k) * scale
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
    const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
    const maxValue = Math.max(...data.map(item => Number(item.value) || 0), 1)
    const overlapRatio = overlap / TAU

    let startValue = 0
    return data.map((item, index) => {
        const value = Number(item.value) || 0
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
