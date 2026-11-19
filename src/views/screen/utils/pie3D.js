/**
 * 3D 环形/实心饼图 series builder。
 * 由 Pie3DChart 与 RegionChart 共用，消除 step / overlap / innerRadius 的隐性漂移。
 */
export function buildPie3DSeries(data, options = {}) {
    const {
        innerRadius = 0.62,
        step = Math.PI * 2 / 720,
        overlap = 0.02,
        minHeight = 0.16,
        maxHeight = 0.48
    } = options
    const radius = Math.max(0, Math.min(innerRadius, 0.95))
    const total = data.reduce((sum, item) => sum + item.value, 0)
    const maxValue = Math.max(...data.map(item => item.value), 1)
    let startAngle = -Math.PI / 2
    let endAngle = -Math.PI / 2
    const series = []

    data.forEach((item, index) => {
        const ratio = total ? item.value / total : 0
        const angle = Math.PI * 2 * ratio
        startAngle = endAngle
        endAngle = index >= data.length - 1 ? Math.PI * 2 - Math.PI / 2 : startAngle + angle
        const drawEnd = endAngle + overlap
        const height = minHeight + (item.value / maxValue) * (maxHeight - minHeight)
        const base = {
            type: 'surface',
            name: item.name,
            wireframe: { show: false },
            parametric: true,
            shading: 'lambert',
            itemStyle: { color: item.color, shininess: 40, reflectivity: 0.3 }
        }

        series.push({
            ...base,
            parametricEquation: {
                u: { min: startAngle, max: drawEnd, step },
                v: { min: 0, max: height, step: height },
                x: (u, v) => Math.sin(u),
                y: (u, v) => Math.cos(u),
                z: (u, v) => v
            }
        })

        if (radius > 0) {
            series.push({
                ...base,
                parametricEquation: {
                    u: { min: startAngle, max: drawEnd, step },
                    v: { min: 0, max: height, step: height },
                    x: (u, v) => radius * Math.sin(u),
                    y: (u, v) => radius * Math.cos(u),
                    z: (u, v) => v
                }
            })
        }

        series.push({
            ...base,
            parametricEquation: {
                u: { min: startAngle, max: drawEnd, step },
                v: { min: 0, max: height, step: height },
                x: (u, v) => v === 0 ? radius * Math.sin(u) : Math.sin(u),
                y: (u, v) => v === 0 ? radius * Math.cos(u) : Math.cos(u),
                z: (u, v) => height
            }
        })

        series.push({
            ...base,
            parametricEquation: {
                u: { min: 0, max: height, step: 0.01 },
                v: { min: 0, max: 1, step: 1 },
                x: (u, v) => v === 0 ? radius * Math.sin(startAngle) : Math.sin(startAngle),
                y: (u, v) => v === 0 ? radius * Math.cos(startAngle) : Math.cos(startAngle),
                z: (u, v) => u
            }
        })

        series.push({
            ...base,
            parametricEquation: {
                u: { min: 0, max: height, step: 0.01 },
                v: { min: 0, max: 1, step: 1 },
                x: (u, v) => v === 0 ? radius * Math.sin(drawEnd) : Math.sin(drawEnd),
                y: (u, v) => v === 0 ? radius * Math.cos(drawEnd) : Math.cos(drawEnd),
                z: (u, v) => u
            }
        })
    })

    return series
}
