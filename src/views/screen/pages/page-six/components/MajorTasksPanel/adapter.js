import keyIcon from '@/assets/page-six/task-key.png'
import doingIcon from '@/assets/page-six/task-doing.png'
import passIcon from '@/assets/page-six/task-pass.png'

const durationLabels = { withinOneMonth: '1个月内', oneToThreeMonths: '1-3个月', overThreeMonths: '3个月以上', unknown: '未知' }
const levelLabels = { high: '高', medium: '中', low: '低' }
const sourceLabels = { annual: '年度工作', meeting: '会议交办', supervision: '督办' }
const reportLabels = { reported: '已报', unreported: '未报', returned: '退回' }
const reportTones = { reported: 'reported', unreported: 'pending', returned: 'returned' }
const durationColors = { withinOneMonth: '#2B6CF6', oneToThreeMonths: '#FF9500', overThreeMonths: '#FF3D6E', unknown: '#9AA7BE' }
const levelColors = { high: '#FF3D6E', medium: '#FF9500', low: '#22C7A5' }

export const displayValue = value => value === null || value === undefined || value === '' ? '—' : value

function adaptDistribution(items, labels, colors) {
    return (Array.isArray(items) ? items : []).map(item => ({
        name: labels[item.dimension] || displayValue(item.dimension),
        value: item.total == null ? null : Number(item.total),
        percent: item.share == null ? '—' : `${Number(item.share).toFixed(1).replace(/\.0$/, '')}%`,
        color: colors[item.dimension] || '#9AA7BE'
    }))
}

export function adaptOverview(data = {}) {
    const overview = data.overview || {}
    const dist = data.distribution || {}
    return {
        total: overview.total,
        cards: [
            { key: 'key', label: '年度重点工作事项', value: displayValue(overview.total), tone: 'normal', icon: keyIcon },
            { key: 'doing', label: '进行中', value: displayValue(overview.ongoingCount), tone: 'green', icon: doingIcon },
            { key: 'done', label: '已办结', value: displayValue(overview.completedCount), tone: 'normal', icon: passIcon }
        ],
        timeliness: adaptDistribution(dist.plannedDuration, durationLabels, durationColors),
        importance: adaptDistribution(dist.level, levelLabels, levelColors)
    }
}

export function adaptTrends(data = {}) {
    const distribution = data.distribution || {}
    const weeks = (Array.isArray(distribution.weeklyTasks) ? distribution.weeklyTasks : []).slice().sort((a, b) => String(a.dimension).localeCompare(String(b.dimension)))
    return {
        weeks: weeks.map(item => displayValue(item.dimension)),
        inProgress: weeks.map(item => item.ongoingCount == null ? null : item.ongoingCount),
        completed: weeks.map(item => item.completedCount == null ? null : item.completedCount),
        totals: weeks.map(item => item.total == null ? null : item.total)
    }
}

export function adaptTask(row) {
    return {
        key: row.id,
        no: displayValue(row.recordCode),
        name: displayValue(row.name),
        source: sourceLabels[row.source] || displayValue(row.source),
        leader: displayValue(row.leaderName),
        dept: displayValue(row.orgName),
        coop: Array.isArray(row.cooperatingOrgNames) && row.cooperatingOrgNames.length ? row.cooperatingOrgNames.join('、') : '—',
        period: durationLabels[row.plannedDurationBucket] || displayValue(row.plannedDurationBucket),
        deadline: row.dueDate ? `（${row.dueDate}）` : '',
        level: levelLabels[row.level] || displayValue(row.level),
        reporter: displayValue(row.reporterName),
        status: reportLabels[row.reportStatus] || displayValue(row.reportStatus),
        statusTone: reportTones[row.reportStatus] || ''
    }
}
