import { getCurrentYear, getCurrentMonth } from '@/views/screen/utils/date'

// ============================================================
// 物畅其流（page-two）组件通用工具：数据兜底、格式化、公共请求参数
// ============================================================

// 是否有值：null / undefined / 空串视为无数据，真实 0 是有值（0 ≠ 缺失）
export function hasValue(value) {
    return !(value === null || value === undefined || value === '')
}

// 缺失值展示兜底：null / undefined / 空串 → '-'，真实 0 正常展示 0
export function missText(value, fallback = '-') {
    return hasValue(value) ? value : fallback
}

// 数值兜底：接口 null / 字段缺失 ≠ 数值 0，展示层统一兜底为 fallback
export function toNum(value, fallback = 0) {
    if (!hasValue(value)) return fallback
    const num = Number(value)
    return Number.isNaN(num) ? fallback : num
}

// 千分位格式化
export function formatNumber(value, fallback = 0) {
    return toNum(value, fallback).toLocaleString('zh-CN')
}

// 统计卡数值展示：缺失 → '-'，有值（含真实 0）→ 千分位格式化
export function formatNumberOrDash(value) {
    return hasValue(value) ? formatNumber(value) : '-'
}

// 统计卡比率展示：缺失 → '-'，有值 → toRate（负数按 0 展示）
export function formatRateOrDash(value) {
    return hasValue(value) ? String(toRate(value)) : '-'
}

// 缩放数值展示：缺失 → '-'，有值 → 原值 / scale 后千分位展示
// 小数部分为 0 时按整数展示，其余最多保留 digits 位小数（尾零不补）
// 用途：接口返回基础单位（吨 / 吨公里 / ㎡ / 元 / 件），展示层换算为亿吨 / 万㎡ / 亿元等口径
export function formatScaledOrDash(value, scale = 1, digits = 2) {
    if (!hasValue(value)) return '-'
    const num = Number((toNum(value, 0) / scale).toFixed(digits))
    return num.toLocaleString('zh-CN', { maximumFractionDigits: digits })
}

// 统一提取接口 data：请求失败（组件 catch 后传 null）或 meta.dataState === 'NO_DATA'
// 时返回 null，与请求失败同语义：统计卡展示 '-'、列表/图表展示空状态
export function pickData(res) {
    if (!res || !res.data || (res.meta && res.meta.dataState === 'NO_DATA')) return null
    return res.data
}

// 百分比兜底：负数按 0 展示
export function toRate(value, fallback = 0) {
    const num = toNum(value, fallback)
    return num < 0 ? 0 : num
}

// 统计周期标签：'2026-01' → '1月'；'2026-01-05' → '1-5'；其余原样返回
export function formatPeriodLabel(dimension) {
    const value = String(dimension == null ? '' : dimension)
    const monthMatch = value.match(/^\d{4}-(\d{2})$/)
    if (monthMatch) return `${Number(monthMatch[1])}月`
    const dayMatch = value.match(/^\d{4}-(\d{2})-(\d{2})$/)
    if (dayMatch) return `${Number(dayMatch[1])}-${Number(dayMatch[2])}`
    return value
}

// 业务年度（integer）：组件统一入口，便于后续统一配置数据年度
export function getBusinessYear() {
    return Number(getCurrentYear())
}

// 统计月份（YYYY-MM）：组件统一入口
export function getBusinessMonth() {
    return getCurrentMonth()
}

// 地区编码：TODO 预留 —— 需从字典 / 地区配置获取，当前全域统计传空
export function getRegionCode() {
    return ''
}

// 以字符串为种子的确定性伪随机数（0~1）：同一 key 每次取值一致，用于接口字段未就绪时的假数据兜底
export function seededRandom(seed) {
    let hash = 0
    String(seed || '').split('').forEach(char => { hash = (hash * 31 + char.charCodeAt(0)) >>> 0 })
    return () => {
        hash = (hash + 0x6D2B79F5) >>> 0
        let t = hash
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}
