import outputIcon from '@/assets/page-four/finance-output.png'
import assetsIcon from '@/assets/page-four/finance-assets.png'
import incomeIcon from '@/assets/page-four/finance-income.png'
import addedIcon from '@/assets/page-four/finance-added.png'
import profitIcon from '@/assets/page-four/finance-profit.png'
import taxIcon from '@/assets/page-four/finance-tax.png'
import staffIcon from '@/assets/page-four/efficiency-staff.png'
import rewardIcon from '@/assets/page-four/efficiency-reward.png'
import salaryIcon from '@/assets/page-four/efficiency-salary.png'

export const economicYears = ['2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024']

const scale = (value, ratio, decimals = 0) => {
    const num = Number(String(value).replace(/,/g, ''))
    if (isNaN(num)) return value
    return (num * ratio).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    })
}

const buildData = (ratio, options = {}) => ({
    total: {
        value: options.totalValue || scale(38, ratio.count),
        unit: '家',
        label: '企业数'
    },
    chart: {
        names: economicYears,
        series: [{
            name: '企业数',
            color: '#2F6BFF',
            topColor: '#2F6BFF',
            data: [2100, 2450, 2780, 3050, 3420, 3680, 3950, 4231].map(v => Math.round(v * ratio.count))
        }]
    },
    finance: [
        { label: '总产出', value: scale(96800, ratio.output), unit: '万元', icon: outputIcon },
        { label: '资产总计', value: scale(312400, ratio.assets), unit: '万元', icon: assetsIcon },
        { label: '营业收入', value: scale(86420, ratio.income), unit: '万元', icon: incomeIcon },
        { label: '增加值', value: scale(32600, ratio.added), unit: '万元', icon: addedIcon },
        { label: '营业利润', value: scale(8930, ratio.profit), unit: '万元', icon: profitIcon },
        { label: '实缴税金', value: scale(3808, ratio.tax), unit: '万元', icon: taxIcon }
    ],
    operation: [
        { label: '营业利润率', progress: options.profitRate || 10.33, value: options.profitRate || 10.33, suffix: '%', unit: '' },
        { label: '企业负债率', progress: options.debtRate || 53.75, value: options.debtRate || 53.75, suffix: '%', unit: '' },
        { label: '总资产周转天数', progress: options.turnoverProgress || 61.2, value: options.turnoverDays || 612, suffix: '', unit: '天' }
    ],
    efficiency: [
        { label: '从业人员', value: scale(9200, ratio.staff), unit: '人', icon: staffIcon },
        { label: '劳动报酬', value: scale(89910, ratio.reward), unit: '万元', icon: rewardIcon },
        { label: '人均月薪', value: scale(8937, ratio.salary), unit: '元', icon: salaryIcon }
    ]
})

export const economicDataByTab = {
    rail: buildData(
        { count: 0.42, output: 0.4, assets: 0.45, income: 0.38, added: 0.42, profit: 0.35, tax: 0.36, staff: 0.45, reward: 0.4, salary: 0.92 },
        { totalValue: 16, profitRate: 8.6, debtRate: 56.2, turnoverProgress: 48.5, turnoverDays: 485 }
    ),
    road: buildData(
        { count: 0.78, output: 0.75, assets: 0.8, income: 0.72, added: 0.76, profit: 0.68, tax: 0.7, staff: 0.8, reward: 0.75, salary: 0.95 },
        { totalValue: 30, profitRate: 9.8, debtRate: 51.3, turnoverProgress: 55, turnoverDays: 550 }
    ),
    water: buildData(
        { count: 0.16, output: 0.28, assets: 0.3, income: 0.26, added: 0.3, profit: 0.22, tax: 0.24, staff: 0.2, reward: 0.28, salary: 1.04 },
        { totalValue: 6, profitRate: 12.4, debtRate: 46.8, turnoverProgress: 42, turnoverDays: 420 }
    ),
    air: buildData(
        { count: 0.09, output: 0.18, assets: 0.2, income: 0.16, added: 0.22, profit: 0.15, tax: 0.14, staff: 0.12, reward: 0.2, salary: 1.12 },
        { totalValue: 4, profitRate: 14.2, debtRate: 44.5, turnoverProgress: 66, turnoverDays: 660 }
    ),
    pipeline: buildData(
        { count: 0.05, output: 0.14, assets: 0.16, income: 0.12, added: 0.16, profit: 0.1, tax: 0.11, staff: 0.04, reward: 0.14, salary: 1.2 },
        { totalValue: 2, profitRate: 16.8, debtRate: 40.2, turnoverProgress: 72, turnoverDays: 720 }
    ),
    multimodal: buildData(
        { count: 0.12, output: 0.2, assets: 0.24, income: 0.18, added: 0.24, profit: 0.18, tax: 0.19, staff: 0.16, reward: 0.22, salary: 0.98 },
        { totalValue: 5, profitRate: 11.5, debtRate: 49.6, turnoverProgress: 52, turnoverDays: 520 }
    ),
    storage: buildData(
        { count: 0.3, output: 0.35, assets: 0.38, income: 0.32, added: 0.36, profit: 0.32, tax: 0.33, staff: 0.28, reward: 0.34, salary: 0.9 },
        { totalValue: 12, profitRate: 9.2, debtRate: 54.1, turnoverProgress: 45, turnoverDays: 450 }
    ),
    postal: buildData(
        { count: 0.22, output: 0.24, assets: 0.26, income: 0.22, added: 0.28, profit: 0.2, tax: 0.21, staff: 0.3, reward: 0.26, salary: 0.86 },
        { totalValue: 9, profitRate: 8.4, debtRate: 57.3, turnoverProgress: 50, turnoverDays: 500 }
    ),
    other: buildData(
        { count: 0.08, output: 0.1, assets: 0.11, income: 0.09, added: 0.12, profit: 0.07, tax: 0.08, staff: 0.09, reward: 0.1, salary: 0.82 },
        { totalValue: 3, profitRate: 7.6, debtRate: 59.1, turnoverProgress: 38, turnoverDays: 380 }
    )
}

export const defaultEconomicData = economicDataByTab.rail
