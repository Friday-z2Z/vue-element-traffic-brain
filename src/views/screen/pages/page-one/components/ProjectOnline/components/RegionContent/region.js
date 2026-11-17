// 区域占比：颜色与顺序按设计稿图例排列（两列行优先）
// 数据来源：src/views/screen/pages/page-one/components/ProjectOnline/data/battleData.js
// （由 3 份 Excel「挂图作战」项目表解析生成，重新生成请运行 _build_data.js）
import { regionData, regionDetails, categoryTotals, REGION_COLORS } from '../../data/battleData'

// 饼图/柱状图数据：默认统计全部项目
export const regions = regionData.all

// 按分类取区域分布（all / continued / starting / toBuilding）
export function getRegionData(category) {
    return regionData[category] || regionData.all
}

// 分区县分类明细（弹窗表格数据）。
// 字段：all 全部 / continued 续建 / starting 促开工 / toBuilding 促开工转在建
export { regionDetails }

// 明细表格的四个分类列（顺序即表头顺序）；theme 对应 Element 主题色（info/primary/warning/success）
export const detailMetrics = [
    { key: 'all', label: '全部', theme: 'info' },
    { key: 'continued', label: '续建', theme: 'primary' },
    { key: 'starting', label: '促开工', theme: 'warning' },
    { key: 'toBuilding', label: '促开工转在建', theme: 'success' }
]

// 分类项目总数（与各区县明细合计一致）
export const categoryTotalsReal = categoryTotals

// 视图切换：饼状图 / 柱状图
export const chartTypes = [
    { label: '饼状图', value: 'pie' },
    { label: '柱状图', value: 'bar' }
]

export const totalOf = list => list.reduce((sum, item) => sum + item.value, 0)

// 返回一位小数的百分比字符串，模板里再拼 %
export const percentOf = (value, total) => (total ? ((value / total) * 100).toFixed(1) : '0.0')

// 按目标总数等比例缩放，余数补到前面的项，保证各项之和精确等于目标总数
export function scaleRegions(list, target) {
    const sum = totalOf(list)
    if (!sum || !target) {
        return list.map(item => ({ ...item, value: 0 }))
    }
    const scaled = list.map(item => ({ ...item, value: Math.floor((item.value * target) / sum) }))
    let diff = target - totalOf(scaled)
    let index = 0
    while (diff > 0) {
        scaled[index % scaled.length].value += 1
        index += 1
        diff -= 1
    }
    return scaled
}

export { REGION_COLORS }
