import { getCurrentYear, getCurrentMonth } from '@/views/screen/utils/date'

// ============================================================
// 工程在线（ProjectOnline）信用监管 / 项目进度监管接口对接通用工具
// 依据接口文档：trans-brain (1).md（内畅外联-工程在线业务接口）、trans-brain (3).md（字典接口）
// 文件名带 miss 标注：多人协同开发防重名
// ============================================================

// 数值兜底：接口 null / 字段缺失 ≠ 数值 0，计算层统一兜底为 fallback
export function toNum(value, fallback = 0) {
    if (value === null || value === undefined || value === '') return fallback
    const num = Number(value)
    return Number.isNaN(num) ? fallback : num
}

// 展示兜底：null / undefined / 空串 → '-'（页面无数据统一显示短横线）；
// 有真实值（含 0）时经 formatter 输出，未传 formatter 则字符串化
export function missText(value, formatter) {
    if (value === null || value === undefined || value === '') return '-'
    return formatter ? formatter(value) : String(value)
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

// 业务年度（integer）：组件统一入口，便于后续统一配置数据年度
export function getMissYear() {
    return Number(getCurrentYear())
}

// 统计月份（YYYY-MM）：组件统一入口
export function getMissMonth() {
    return getCurrentMonth()
}

// 地区编码：TODO-miss 预留 —— 需从字典 / 地区配置获取，当前全域统计传空
export function getMissRegionCode() {
    return ''
}

// 分页参数约定：一次拉取全量数据（页码从 1 开始）
// 注意：部分接口文档声明 pageSize 有上限（如最大 100），仍按本约定传 999，冲突项已在对接说明文档中记录
export function missPageParams(pageSize = 100) {
    return { page: 1, pageSize }
}
