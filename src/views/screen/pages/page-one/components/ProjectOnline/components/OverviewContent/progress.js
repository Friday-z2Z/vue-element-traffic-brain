import bgProject from '@/assets/page-one/bg-project-progress.png'
import bgInvest from '@/assets/page-one/bg-investment-progress.png'
import projectTitle from '@/assets/page-one/icon-project-title.png'
import projectTotal from '@/assets/page-one/icon-project-total.png'
import projectPlan from '@/assets/page-one/icon-project-plan.png'
import projectStarted from '@/assets/page-one/icon-project-started.png'
import projectRate from '@/assets/page-one/icon-project-rate.png'
import investTitle from '@/assets/page-one/icon-invest-title.png'
import investAnnual from '@/assets/page-one/icon-invest-annual.png'
import investPlan from '@/assets/page-one/icon-invest-plan.png'
import investDone from '@/assets/page-one/icon-invest-done.png'
import investRate from '@/assets/page-one/icon-invest-rate.png'

const amountText = value => value === null || value === undefined || !Number.isFinite(Number(value)) ? '—' : Number(value).toFixed(2)
const percentValue = value => {
    const parsed = parseFloat(value)
    return Number.isFinite(parsed) ? Math.min(parsed, 100) : 0
}

// 由聚合后的 overview 构造两列总览卡片；月份取项目记录日期，不再固定写死。
export function buildProgressGroups(overview, year = '', month = null) {
    const p = overview.project
    const inv = overview.invest
    const cumRateNum = percentValue(inv.rate)
    const annualRate = inv.annualRate || inv.rate || '—'
    const annualRateNum = percentValue(annualRate)
    const period = month ? `1-${month}月` : '累计'

    const totalCount = p.total
    const projectPercent = totalCount ? 100 : 0
    const startedPercent = totalCount ? percentValue(p.rate) : 0
    const investPlanPercent = inv.yearPlanYi ? 100 : 0
    const investCumPlanPercent = inv.cumPlanYi ? 100 : 0

    return [
        {
            key: 'project',
            title: '项目进度',
            theme: 'blue',
            icon: projectTitle,
            background: bgProject,
            clickable: true,
            items: [
                { label: '项目总数', icon: projectTotal, value: String(totalCount), unit: '个', extra: projectPercent ? '100%' : '0%', percent: projectPercent },
                { label: '计划开工', icon: projectPlan, value: String(totalCount), unit: '个', extra: String(totalCount), percent: projectPercent },
                { label: '已开工', icon: projectStarted, value: String(p.started), unit: '个', extra: String(p.started), percent: startedPercent },
                { label: '开工率', icon: projectRate, value: String(p.rate).replace('%', ''), unit: '%', extra: p.rate, percent: startedPercent }
            ]
        },
        {
            key: 'invest',
            title: '投资进度',
            theme: 'green',
            icon: investTitle,
            background: bgInvest,
            clickable: true,
            items: [
                { label: `${year || '本'}年度计划投资`, icon: investAnnual, value: amountText(inv.yearPlanYi), unit: '亿', extra: investPlanPercent ? '100%' : '0%', percent: investPlanPercent },
                { label: `${period}计划`, icon: investPlan, value: amountText(inv.cumPlanYi), unit: '亿', extra: investCumPlanPercent ? '100%' : '0%', percent: investCumPlanPercent },
                { label: `${period}完成`, icon: investDone, value: amountText(inv.cumActualYi), unit: '亿', extra: inv.rate, percent: cumRateNum },
                { label: '年度完成率', icon: investRate, value: String(annualRate).replace('%', ''), unit: annualRate === '—' ? '' : '%', extra: annualRate, percent: annualRateNum }
            ]
        }
    ]
}
