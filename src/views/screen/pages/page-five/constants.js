// 枚举值均以交通应急接口文档为准

// 预警类型（/v1/emergency/warnings 及各预警相关接口 type 枚举）
export const WARNING_TYPE_LABELS = {
    license: '资质预警',
    speeding: '超速预警',
    fatigue: '疲劳驾驶预警',
    video: '视频识别预警',
    hotWork: '动火作业预警',
    tempPower: '临时用电预警',
    device: '设备异常预警',
    weather: '气象预警',
    checkin: '签到预警',
    virtualLocation: '虚拟点位预警'
}

// 应急事件类型（/v1/emergency/events type 枚举，字典 event_type 共 9 项，key 以 dictValue 为准）
export const EVENT_TYPE_LABELS = {
    accident: '交通事故',
    closure: '道路封闭',
    vehicleBreakdown: '车辆抛锚',
    fallenTree: '树木倒伏',
    guardrailDamage: '护栏损坏',
    collapse: '边坡塌方',
    bridge: '桥梁损毁',
    fire: '火灾',
    device: '设备异常'
}

// 风险类型（/v1/emergency/port/risks/overview distribution.type 枚举）
// 原型饼图固定 5 类：weather/water/device 由前端归并成「其他」
export const RISK_TYPE_LABELS = {
    tank: '储罐罐区',
    fall: '高处坠落',
    yard: '集装箱堆场',
    warehouse: '危险品仓库',
    weather: '气象风险',
    water: '水旱风险',
    device: '设备风险',
    other: '其他'
}

// 风险类型饼图配色
export const RISK_TYPE_COLORS = {
    tank: '#2f7ef5',
    fall: '#18b57a',
    yard: '#8bb8ff',
    warehouse: '#ff9f2e'
}
export const RISK_TYPE_OTHER_COLOR = '#f5c62e'

// 应急资源类型（/v1/emergency/resources type 枚举）
export const RESOURCE_TYPE_LABELS = {
    base: '应急基地',
    team: '应急队伍',
    equipment: '重型设备',
    transport: '应急运力',
    warehouse: '应急仓库',
    expert: '应急专家'
}

// 等级配色（level: high/medium/low）
export const LEVEL_COLORS = {
    high: '#f5483b',
    medium: '#ff9f2e',
    low: '#2d87ff'
}

// 处置状态文案（status: pending/processing/disposed）
export const STATUS_LABELS = {
    pending: '待处置',
    processing: '处理中',
    disposed: '已处置'
}

// 数值兜底：null/undefined 不等于 0，统一展示为空
export function formatValue(value) {
    return value === null || value === undefined ? '' : value
}

// 接口分组结果以 dimension 标识类别；成功返回但缺少的类别按零显示。
export function distributionValues(rows, field = 'total') {
    return (Array.isArray(rows) ? rows : []).reduce((values, row) => {
        if (row && row.dimension != null) values[row.dimension] = row[field]
        return values
    }, {})
}

// 接口时间按服务时区 UTC 返回，截取 HH:mm 用于列表展示
export function formatTimeHM(time) {
    if (!time || typeof time !== 'string') return ''
    return time.slice(11, 16)
}
