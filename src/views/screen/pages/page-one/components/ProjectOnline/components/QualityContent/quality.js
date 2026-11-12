// 甬路品质（对应设计稿）

// 顶部三个统计卡：投入项目 / 本月打卡 / 预警总数
export const stats = [
    { key: 'invest', label: '投入项目', value: 56, unit: '个' },
    { key: 'checkin', label: '本月打卡', value: 1188, unit: '次' },
    { key: 'warning', label: '预警总数', value: 112, unit: '条' }
]

// 底部三个自检项
export const inspections = [
    { key: 'self', label: '施工单位自检', value: 1148, unit: '条' },
    { key: 'supervise', label: '监理单位抽检', value: 365, unit: '条' },
    { key: 'owner', label: '业主单位检测', value: 344, unit: '条' }
]

// 试验检测直报（按月）：1-9 月数值，右上角标签为达标率
export const report = {
    months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月'],
    values: [118, 142, 156, 170, 185, 198, 210, 222, 235],
    rate: 98
}

// 标题栏右侧：本月打卡次数
export const checkinCount = 1188
