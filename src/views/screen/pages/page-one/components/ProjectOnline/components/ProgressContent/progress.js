// 项目进度监管（对应设计稿）
// 数据来源：src/views/screen/pages/page-one/components/ProjectOnline/data/battleData.js
// 以下均为「由筛选后项目列表构建」的函数，配合 filterStore 实现数据联动
import { REGION_COLORS } from '../../data/battleData'

const CAT_LABEL = { continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }
const LIGHT_TO_STATUS = { green: 'normal', yellow: 'watch', red: 'lag' }

// 顶部两个统计卡：全部项目 / 已开工
export function buildStats(list, totals) {
    return [
        { key: 'total', label: '全部项目', value: list.length, unit: '个' },
        { key: 'started', label: '已开工', value: totals.continued + totals.toBuilding, unit: '个' }
    ]
}

// 中部伪3D 柱：续建 / 促开工 / 促开工转在建
export function buildBars(totals) {
    return [
        { key: 'continued', label: '续建', value: totals.continued, color: '#4b8bf5' },
        { key: 'starting', label: '促开工', value: totals.starting, color: '#f4a24a' },
        { key: 'toBuilding', label: '促开工转在建', value: totals.toBuilding, color: '#22c7a5' }
    ]
}

// 底部推进条：正常推进 / 关注 / 滞后
export function buildStatus(list) {
    const greenCount = list.filter(p => p.light === 'green').length
    const yellowCount = list.filter(p => p.light === 'yellow').length
    const redCount = list.filter(p => p.light === 'red').length
    return [
        { key: 'normal', label: '正常推进', value: greenCount, type: 'normal' },
        { key: 'watch', label: '关注', value: yellowCount, type: 'watch' },
        { key: 'lag', label: '滞后', value: redCount, type: 'lag' }
    ]
}

// 项目类别进度（弹窗表格）：开工率 = 已开工 / 计划开工
export function buildCategoryProgress(list) {
    const count = cat => list.filter(p => p.category === cat).length
    return [
        { key: 'continued', label: '续建', total: count('continued'), plan: count('continued'), started: count('continued') },
        { key: 'starting', label: '促开工', total: count('starting'), plan: count('starting'), started: 0 },
        { key: 'toBuilding', label: '促开工转在建', total: count('toBuilding'), plan: count('toBuilding'), started: count('toBuilding') }
    ]
}

// 重点项目清单（status: normal 正常 / watch 关注 / lag 滞后）
export function buildKeyProjects(list) {
    return list.map(p => {
        let progress
        if (p.category === 'starting') {
            const stageKeys = ['gongke', 'chushe', 'shigongtu', 'tudibao', 'xianxingduan', 'zhengshitd', 'shigongxuke']
            const done = stageKeys.filter(k => p.stages && p.stages[k] != null && p.stages[k] !== '/' && String(p.stages[k]).trim() !== '').length
            progress = Math.round((done / stageKeys.length) * 100)
        } else {
            progress = p.cumRate != null ? Math.round(p.cumRate * 100) : 0
        }
        return {
            id: p.id,
            name: p.name,
            category: CAT_LABEL[p.category],
            progress,
            status: LIGHT_TO_STATUS[p.light] || 'watch'
        }
    })
}

// 筛选下拉（弹窗内）
export const stageOptions = ['全部阶段', '续建', '促开工', '促开工转在建']
export const regionOptions = ['全市', ...Object.keys(REGION_COLORS).filter(k => k !== '其他')]
export const yearOptions = ['2026', '2025', '2024']
export const statusText = { normal: '正常', watch: '关注', lag: '滞后' }
export { CAT_LABEL }
