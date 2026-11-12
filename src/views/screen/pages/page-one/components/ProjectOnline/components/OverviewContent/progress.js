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

// 重点项目推进总览：项目进度 / 投资进度 两列
// percent 为进度条百分比（0 时只显示底条），extra 为进度条右侧的辅助值
export const progressGroups = [
    {
        key: 'project',
        title: '项目进度',
        theme: 'blue',
        icon: projectTitle,
        background: bgProject,
        items: [
            { label: '项目总数', icon: projectTotal, value: '9', unit: '个', extra: '100%', percent: 100 },
            { label: '计划开工', icon: projectPlan, value: '277.5', unit: '个', extra: '277.5', percent: 95 },
            { label: '已开工', icon: projectStarted, value: '277.5', unit: '个', extra: '277.5', percent: 0 },
            { label: '开工率', icon: projectRate, value: '--', unit: '%', extra: '--', percent: 0 }
        ]
    },
    {
        key: 'invest',
        title: '投资进度',
        theme: 'green',
        icon: investTitle,
        background: bgInvest,
        items: [
            { label: '年度计划投资', icon: investAnnual, value: '277.5', unit: '亿', extra: '100%', percent: 100 },
            { label: '1-6月计划', icon: investPlan, value: '277.5', unit: '亿', extra: '35%', percent: 35 },
            { label: '1-6月完成', icon: investDone, value: '277.5', unit: '亿', extra: '56%', percent: 56 },
            { label: '完成率', icon: investRate, value: '--', unit: '%', extra: '--', percent: 45 }
        ]
    }
]
