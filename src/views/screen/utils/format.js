// 大屏通用格式化工具：集中数值/百分比/金额格式化，避免各视图重复实现

// 千分位：12345 -> 12,345；非法值回退 0
export const formatNumber = (n) => (Number(n) || 0).toLocaleString('en-US')

// 百分比：可指定小数位，total 为 0 时返回补零字符串
export const percent = (value, total, digits = 1) =>
    total ? ((Number(value) || 0) / total * 100).toFixed(digits) : (0).toFixed(digits)

// 两位小数百分比（overview 历史口径）
export const percentOf = (value, total) => percent(value, total, 2)

// 万元 -> 亿元：整数不带小数（53），一位小数保留（1.1）
export const trimYi = (wan) => String(+((wan || 0) / 10000).toFixed(1))

// 万元 -> 亿元：固定一位小数（34.4 / 0.0）
export const fixedYi = (wan) => ((wan || 0) / 10000).toFixed(1)

// 对数组按字段求和，非法值按 0 计
export const sumBy = (list, key) => (list || []).reduce((s, p) => s + (Number(p[key]) || 0), 0)
