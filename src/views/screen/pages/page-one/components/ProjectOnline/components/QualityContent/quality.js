// 甬路品质（对应设计稿）
// 仅保留展示结构与文案，数值一律来自 /v1/link/quality/overview；失败或无数据时显示 0。

// 顶部三个统计卡：投入项目 / 本月打卡 / 预警总数
export const stats = [
    { key: 'invest', label: '投入项目', value: 0, unit: '个' },
    { key: 'checkin', label: '本月打卡', value: 0, unit: '次' },
    { key: 'warning', label: '预警总数', value: 0, unit: '条' }
]

// 底部三个自检项
export const inspections = [
    { key: 'self', label: '施工单位自检', value: 0, unit: '条' },
    { key: 'supervise', label: '监理单位抽检', value: 0, unit: '条' },
    { key: 'owner', label: '业主单位检测', value: 0, unit: '条' }
]

// 试验检测直报（按月）；初始为空，等待接口返回
export const report = {
    months: [],
    values: [],
    rate: 0
}
