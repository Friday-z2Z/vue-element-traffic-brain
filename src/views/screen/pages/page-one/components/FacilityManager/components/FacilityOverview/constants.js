// 设施设备总览：枚举中文名映射 + 图表配色 + 地区字典缓存
// 枚举取值以后端接口文档为准；文档未给出中文名的映射集中在此便于调整
import { getSharedRegions } from '@/api/facilityManager/facilityOverview'

// 技术等级（公路里程 technicalGrade：I~IV）
export const technicalGradeLabels = {
    expressway: '高速公路',
    I: '一级公路',
    II: '二级公路',
    III: '三级公路',
    IV: '四级公路'
}

// 行政等级（administrativeGrade）
export const administrativeGradeLabels = {
    national: '国道',
    provincial: '省道',
    county: '县道',
    town: '乡道',
    village: '村道'
}

// 设备类型（devices.type）
export const deviceTypeLabels = {
    camera: '摄像头',
    sensor: '传感器',
    scale: '称重设备'
}

// 设备状态（devices.status）
export const deviceStatusLabels = {
    online: '在线',
    offline: '离线',
    disabled: '停用'
}

// 结构物类型（structures.facilityType）
export const facilityTypeLabels = {
    bridge: '桥梁',
    tunnel: '隧道',
    slope: '边坡'
}

// 结构物状态（structures / ship-locks / waiting-areas 的 status）
export const structureStatusLabels = {
    normal: '正常',
    maintenance: '养护中'
}

// 航道技术等级 → 中文（罗马数字转中文序数）
const chineseNumerals = { I: '一', II: '二', III: '三', IV: '四', V: '五', VI: '六', VII: '七' }
export const channelGradeLabel = (dimension) => {
    if (dimension == null || dimension === '') return ''
    const key = String(dimension)
    return `${chineseNumerals[key] || key}级航道`
}

// 图表配色（沿用原 mock 配色循环使用）
export const chartColors = [
    '#4b8cf5', '#22c7a5', '#f7a23c', '#7fb0f5', '#e94663',
    '#8d7bf0', '#35b8c4', '#5f7fd0', '#9fb6d8', '#b8c6da'
]

// 占比：接口 shares 直接给 %，保留两位小数；无值返回空串
export const formatShare = (value) => {
    if (value == null || value === '') return ''
    const num = Number(value)
    if (!Number.isFinite(num)) return ''
    return num.toFixed(2)
}

// 展示缺失值时使用短横线，数值 0 保持原样。
export const displayValue = value => value == null || value === '' ? '-' : value

// 数值千分位：缺失/非法返回短横线，区分无数据与 0。
export const formatCount = (value) => {
    if (value == null || value === '') return '-'
    const num = Number(value)
    return Number.isFinite(num) ? num.toLocaleString('en-US') : '-'
}

// 最近上报/观测时间：接口返回 ISO 8601 UTC 字符串（如 2026-12-09T01:00:00Z，可含小数秒，无值为 null），
// 兼容历史秒/毫秒时间戳；统一按 Asia/Shanghai 时区展示（Date 解析自带时区换算，勿再手动 +8h）
export const formatDateTime = (value) => {
    if (value == null || value === '') return ''
    const text = String(value)
    let date
    if (/^\d{10,13}$/.test(text)) {
        const raw = Number(text)
        date = new Date(text.length >= 13 ? raw : raw * 1000)
    } else if (typeof value === 'number') {
        date = new Date(value < 1e12 ? value * 1000 : value)
    } else {
        date = new Date(text)
    }
    if (Number.isNaN(date.getTime())) return text
    const parts = new Intl.DateTimeFormat('zh-CN', {
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    }).formatToParts(date)
    const pick = type => (parts.find(part => part.type === type) || {}).value || ''
    return `${pick('year')}-${pick('month')}-${pick('day')} ${pick('hour')}:${pick('minute')}`
}

// 技术状况等级着色（一类 good / 二类 normal / 三类 warn / 四五类 danger）
export const conditionGradeTone = (grade) => {
    const text = String(grade || '')
    if (text.includes('一')) return 'good'
    if (text.includes('二')) return 'normal'
    if (text.includes('三')) return 'warn'
    if (text) return 'danger'
    return 'normal'
}

// 地区字典（getSharedRegions）：叶子节点作下拉选项，全部节点用于 code→name 映射；模块级缓存
let regionCache = null
export function loadRegions() {
    if (!regionCache) {
        regionCache = getSharedRegions()
            .then((res) => {
                const options = []
                const nameMap = {}
                const walk = (list) => {
                    (list || []).forEach((node) => {
                        if (!node) return
                        if (node.code) nameMap[node.code] = node.name || node.code
                        if (Array.isArray(node.children) && node.children.length) {
                            walk(node.children)
                        } else if (node.code) {
                            options.push({ code: node.code, name: node.name || node.code })
                        }
                    })
                }
                walk(res.data)
                return { options, nameMap }
            })
            .catch(() => {
                regionCache = null
                return { options: [], nameMap: {}}
            })
    }
    return regionCache
}
