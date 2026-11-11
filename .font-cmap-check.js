const fs = require('fs')
const zlib = require('zlib')
const buf = fs.readFileSync('src/font/dingtalk_jinbuti-webfont.woff')
console.log('signature:', buf.toString('ascii', 0, 4), 'tables:', buf.readUInt16BE(12))
let cmap
for (let i = 0; i < buf.readUInt16BE(12); i++) {
    const p = 44 + i * 20
    const tag = buf.toString('ascii', p, p + 4)
    const off = buf.readUInt32BE(p + 4)
    const compLen = buf.readUInt32BE(p + 8)
    const origLen = buf.readUInt32BE(p + 12)
    if (tag === 'cmap') {
        const raw = buf.slice(off, off + compLen)
        cmap = compLen < origLen ? zlib.inflateSync(raw) : raw
    }
}
if (!cmap) {
    console.log('no cmap table')
    process.exit(0)
}
const numSub = cmap.readUInt16BE(2)
let maxCode = 0
let hasCJK = false
const ranges = []
for (let i = 0; i < numSub; i++) {
    const p = 4 + i * 8
    const subOff = cmap.readUInt32BE(p + 4)
    const format = cmap.readUInt16BE(subOff)
    console.log('subtable', i, 'format', format)
    if (format === 4) {
        const segCountX2 = cmap.readUInt16BE(subOff + 6)
        const segCount = segCountX2 / 2
        const endBase = subOff + 14
        const startBase = endBase + segCountX2 + 2
        for (let s = 0; s < segCount; s++) {
            const end = cmap.readUInt16BE(endBase + s * 2)
            const start = cmap.readUInt16BE(startBase + s * 2)
            if (end > maxCode) maxCode = end
            if (start <= 0x9fff && end >= 0x4e00) hasCJK = true
            ranges.push([start, end])
        }
    } else if (format === 12) {
        const n = cmap.readUInt32BE(subOff + 12)
        for (let g = 0; g < n; g++) {
            const start = cmap.readUInt32BE(subOff + 16 + g * 12)
            const end = cmap.readUInt32BE(subOff + 20 + g * 12)
            if (end > maxCode) maxCode = end
            if (start <= 0x9fff && end >= 0x4e00) hasCJK = true
            ranges.push([start, end])
        }
    }
}
console.log('max codepoint: 0x' + maxCode.toString(16))
console.log('contains CJK U+4E00-U+9FFF:', hasCJK)
console.log('sample ranges:', ranges.slice(0, 10).map(r => '0x' + r[0].toString(16) + '-0x' + r[1].toString(16)).join(', '))
