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
