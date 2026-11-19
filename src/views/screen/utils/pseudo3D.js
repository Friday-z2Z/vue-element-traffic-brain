// 伪 3D 柱体 SVG 工具：颜色派生与 image:// 拼装统一收敛。
export const normalizeHex = (hex) => {
    const value = String(hex || '').replace('#', '')
    const full = value.length === 3 ? value.split('').map(char => char + char).join('') : value
    return /^[0-9a-f]{6}$/i.test(full) ? full : '8fa8c8'
}

export const mixColor = (hex, target, ratio) => {
    const n = parseInt(normalizeHex(hex), 16)
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    const t = target === 'white' ? [255, 255, 255] : [0, 0, 0]
    const out = c.map((v, i) => Math.round(v + (t[i] - v) * ratio))
    return '#' + out.map(x => x.toString(16).padStart(2, '0')).join('')
}

export const lighten = (hex, ratio) => mixColor(hex, 'white', ratio)
export const darken = (hex, ratio) => mixColor(hex, 'black', ratio)

export const svgImage = (svg) => `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

// 方块立方体柱身：顶面 / 正面 / 右侧面三色
export const cubeImage = (top, front, side) => svgImage([
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="100" viewBox="0 0 14 100" preserveAspectRatio="none">',
    `<path d="M0,2 L4,0 L14,0 L10,2 Z" fill="${top}"/>`,
    `<path d="M0,2 L10,2 L10,100 L0,100 Z" fill="${front}"/>`,
    `<path d="M10,2 L14,0 L14,98 L10,100 Z" fill="${side}"/>`,
    '</svg>'
].join(''))

// 圆柱柱身：横向渐变，两侧暗、中间亮
export const cylinderImage = (stops) => svgImage([
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="100" viewBox="0 0 14 100" preserveAspectRatio="none">',
    '<defs>',
    '<linearGradient id="side" x1="0" y1="0" x2="1" y2="0">',
    ...stops.map(([offset, color]) => `<stop offset="${offset}" stop-color="${color}"/>`),
    '</linearGradient>',
    '</defs>',
    '<rect x="0" y="0" width="14" height="100" fill="url(#side)"/>',
    '</svg>'
].join(''))

// 圆柱高光层：中心亮、向两侧衰减
export const highlightImage = () => svgImage([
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
].join(''))

export const capSeries = (name, data, position, color, z) => ({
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
