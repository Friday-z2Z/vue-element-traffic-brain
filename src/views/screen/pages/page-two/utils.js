import { getCurrentYear, getCurrentMonth } from '@/views/screen/utils/date'

// ============================================================
// 物畅其流（page-two）组件通用工具：数据兜底、格式化、公共请求参数
// ============================================================

// 数值兜底：接口 null / 字段缺失 ≠ 数值 0，展示层统一兜底为 fallback
export function toNum(value, fallback = 0) {
    if (value === null || value === undefined || value === '') return fallback
    const num = Number(value)
    return Number.isNaN(num) ? fallback : num
}

// 千分位格式化
export function formatNumber(value, fallback = 0) {
    return toNum(value, fallback).toLocaleString('zh-CN')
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
