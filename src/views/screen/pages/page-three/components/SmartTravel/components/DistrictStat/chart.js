// 伪三维圆柱：柱身用 pictorialBar + 横向渐变 SVG（两侧偏暗、中间亮），
// 顶盖 / 底盖用独立 circle 符号（非等比 symbolSize 得到椭圆），
// 高光层位于底盖之上、顶盖之下：覆盖底部但不遮挡顶部椭圆。

const cylinderImage = () => {
    const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="100" viewBox="0 0 14 100" preserveAspectRatio="none">',
        '<defs>',
        '<linearGradient id="side" x1="0" y1="0" x2="1" y2="0">',
        '<stop offset="0%" stop-color="#0F68D6"/>',
        '<stop offset="20%" stop-color="#2793FF"/>',
        '<stop offset="50%" stop-color="#6DBBFF"/>',
        '<stop offset="80%" stop-color="#2793FF"/>',
        '<stop offset="100%" stop-color="#0F68D6"/>',
        '</linearGradient>',
        '</defs>',
        '<rect x="0" y="0" width="14" height="100" fill="url(#side)"/>',
        '</svg>'
    ].join('')
    return `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

// 独立高光层：置于最上层，贯穿柱身并覆盖到底盖
const highlightImage = () => {
    const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="100" viewBox="0 0 14 100" preserveAspectRatio="none">',
        '<defs>',
        '<linearGradient id="hl" x1="0" y1="0" x2="1" y2="0">',
        '<stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>',
        '<stop offset="30%" stop-color="#ffffff" stop-opacity="0.06"/>',
        '<stop offset="50%" stop-color="#ffffff" stop-opacity="0.38"/>',
        '<stop offset="70%" stop-color="#ffffff" stop-opacity="0.06"/>',
        '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>',
        '</linearGradient>',
        '</defs>',
        '<rect x="0" y="0" width="14" height="100" fill="url(#hl)"/>',
        '</svg>'
    ].join('')
    return `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const cap = (name, data, position, color, z) => ({
    name,
    type: 'pictorialBar',
    data,
    symbol: 'circle',
    symbolSize: [14, 7],
    symbolPosition: position,
    symbolOffset: [0, position === 'end' ? '-50%' : '50%'],
    barWidth: 16,
    barGap: '-100%',
    itemStyle: { color },
    tooltip: { show: false },
    z
})

export function buildOption(districts, values) {
    return {
        animationDuration: 600,
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#b9d3f5',
            textStyle: { color: '#424f6a', fontSize: 12 }
        },
        grid: { left: 0, right: 0, top: 20, bottom: 0, containLabel: true },
        xAxis: {
            type: 'category',
            data: districts,
            axisLine: { lineStyle: { color: '#a9c6ee' } },
            axisTick: { show: false },
            axisLabel: { color: '#4a5b7d', fontSize: 11, interval: 0 }
        },
        yAxis: {
            type: 'value',
            min: 0,
            max: 600,
            interval: 100,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#4a5b7d', fontSize: 11 },
            splitLine: { lineStyle: { color: 'rgba(150, 183, 232, 0.28)', type: 'dashed' } }
        },
        series: [
            {
                name: '数量',
                type: 'pictorialBar',
                data: values,
                symbol: cylinderImage(),
                symbolSize: [14, '100%'],
                barWidth: 16,
                symbolOffset: [0, 0],
                z: 2
            },
            cap('顶盖', values, 'end', '#6DBBFF', 4),
            cap('底盖', values, 'start', '#0F68D6', 2),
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
