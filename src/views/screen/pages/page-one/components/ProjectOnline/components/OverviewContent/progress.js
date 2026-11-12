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

// 由聚合后的 overview 构造两列总览卡片（项目进度 / 投资进度）。
// overview 来自 selectors.aggregate(筛选后项目列表).overview，可随筛选条件变化。
export function buildProgressGroups(overview) {
    const p = overview.project
    const inv = overview.invest
    const monthRate = inv.monthPlanYi ? (inv.monthActualYi / inv.monthPlanYi * 100).toFixed(1) : '0.0'
    const cumRateNum = parseFloat(inv.rate)

    // 总数为 0 时进度应为 0：避免“0 个却显示满条 / 100%”的矛盾
    const totalCount = p.total
    const projectPercent = totalCount ? 100 : 0
    const startedPercent = totalCount ? parseFloat(p.rate) : 0
    const investPlanYi = inv.yearPlanYi
    const investPlanPercent = investPlanYi ? 100 : 0
    const investCumPlanPercent = inv.cumPlanYi ? 100 : 0

    return [
        {
            key: 'project',
            title: '项目进度',
            theme: 'blue',
            icon: projectTitle,
            background: bgProject,
            clickable: true, // 整卡可点击，打开项目进度弹窗（醒目进度模块）
            items: [
                { label: '项目总数', icon: projectTotal, value: String(totalCount), unit: '个', extra: projectPercent ? '100%' : '0%', percent: projectPercent },
                { label: '计划开工', icon: projectPlan, value: String(totalCount), unit: '个', extra: String(totalCount), percent: projectPercent },
                { label: '已开工', icon: projectStarted, value: String(p.started), unit: '个', extra: String(p.started), percent: startedPercent },
                { label: '开工率', icon: projectRate, value: p.rate.replace('%', ''), unit: '%', extra: p.rate, percent: startedPercent }
            ]
        },
        {
            key: 'invest',
            title: '投资进度',
            theme: 'green',
            icon: investTitle,
            background: bgInvest,
            clickable: true, // 整卡可点击，打开投资进度弹窗（醒目进度模块）
            items: [
                { label: '年度计划投资', icon: investAnnual, value: inv.yearPlanYi.toFixed(2), unit: '亿', extra: investPlanPercent ? '100%' : '0%', percent: investPlanPercent },
                { label: '1-10月计划', icon: investPlan, value: inv.cumPlanYi.toFixed(2), unit: '亿', extra: investCumPlanPercent ? '100%' : '0%', percent: investCumPlanPercent },
                { label: '1-10月完成', icon: investDone, value: inv.cumActualYi.toFixed(2), unit: '亿', extra: inv.rate, percent: Math.min(cumRateNum, 100) },
                { label: '完成率', icon: investRate, value: inv.rate.replace('%', ''), unit: '%', extra: inv.rate, percent: Math.min(cumRateNum, 100) }
            ]
        }
    ]
}
