// 区域占比：颜色与顺序按设计稿图例排列（两列行优先，正好对应图片左右两列）
export const regions = [
    { name: '北仑', value: 8, color: '#1f5fbf' },
    { name: '宁海', value: 6, color: '#f5a623' },
    { name: '余姚', value: 6, color: '#35c9c9' },
    { name: '市级', value: 4, color: '#6dc0f5' },
    { name: '慈溪', value: 3, color: '#4cc38a' },
    { name: '海曙', value: 3, color: '#8fd66a' },
    { name: '镇海', value: 3, color: '#3b82f6' },
    { name: '象山', value: 2, color: '#2c5f9e' },
    { name: '奉化', value: 2, color: '#f06292' },
    { name: '前湾', value: 1, color: '#8ec5ff' },
    { name: '鄞州', value: 1, color: '#7f8c9b' }
]

// 分区县分类明细（弹窗表格数据）。
// 字段：all 全部 / continued 续建 / starting 促开工 / toBuilding 促开工转在建。
// 顺序与设计稿弹窗一致；颜色沿用上方图例，保证与饼图配色统一。
export const regionDetails = [
    { name: '北仑', color: '#1f5fbf', all: 8, continued: 5, starting: 2, toBuilding: 1 },
    { name: '宁海', color: '#f5a623', all: 6, continued: 4, starting: 2, toBuilding: 0 },
    { name: '余姚', color: '#35c9c9', all: 6, continued: 3, starting: 2, toBuilding: 1 },
    { name: '市级', color: '#6dc0f5', all: 4, continued: 4, starting: 0, toBuilding: 0 },
    { name: '慈溪', color: '#4cc38a', all: 3, continued: 2, starting: 0, toBuilding: 1 },
    { name: '海曙', color: '#8fd66a', all: 3, continued: 2, starting: 1, toBuilding: 0 },
    { name: '镇海', color: '#3b82f6', all: 3, continued: 2, starting: 1, toBuilding: 0 },
    { name: '奉化', color: '#f06292', all: 2, continued: 2, starting: 0, toBuilding: 0 },
    { name: '象山', color: '#2c5f9e', all: 2, continued: 1, starting: 1, toBuilding: 0 },
    { name: '鄞州', color: '#7f8c9b', all: 1, continued: 1, starting: 0, toBuilding: 0 },
    { name: '前湾', color: '#8ec5ff', all: 1, continued: 1, starting: 0, toBuilding: 0 }
]

// 明细表格的四个分类列（顺序即表头顺序）；theme 对应 Element 主题色（info/primary/warning/success）
export const detailMetrics = [
    { key: 'all', label: '全部', theme: 'info' },
    { key: 'continued', label: '续建', theme: 'primary' },
    { key: 'starting', label: '促开工', theme: 'warning' },
    { key: 'toBuilding', label: '促开工转在建', theme: 'success' }
]

// 分段器四个分类对应的项目总数（设计稿：39 / 27 / 9 / 3）
export const categoryTotals = {
    all: 39,
    continued: 27,
    starting: 9,
    toBuilding: 3
}

// 视图切换：饼视图 / 柱状图
export const chartTypes = [
    { label: '饼视图', value: 'pie' },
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

// ECharts 3D 饼图与柱状图的 option 在 RegionChart.vue 内生成（依赖 echarts-gl 的 grid3D/surface）
