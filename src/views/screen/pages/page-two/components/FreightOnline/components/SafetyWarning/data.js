// 安全预警总览：顶部统计卡
export const warningStats = [
    { key: 'total', label: '预警总数', value: '618', unit: '起', tone: 'total' },
    { key: 'qualification', label: '经营资质预警', value: '214', unit: '起', tone: 'red' },
    { key: 'behavior', label: '违规营运行为预警', value: '404', unit: '起', tone: 'blue' }
]

export const warningTotal = '618'

// 按方案两类拆分：分项图例（3D 环形与列表共用）
export const warningTypes = [
    { name: '车辆年检到期/不达标', value: 96, percent: '15.5%', color: '#7FB2FF' },
    { name: '营运证过期', value: 62, percent: '10%', color: '#2F6BFF' },
    { name: '经营许可证到期', value: 34, percent: '5.5%', color: '#4B8BFF' },
    { name: '企业备案核查', value: 22, percent: '3.6%', color: '#A9C6EE' },
    { name: '超速驾驶', value: 286, percent: '46.3%', color: '#2FBF9B' },
    { name: '长时间驾驶', value: 130, percent: '21%', color: '#FF9A3D' },
    { name: '未开启卫星定位', value: 46, percent: '7.4%', color: '#9B7BF0' },
    { name: '违规上高速', value: 42, percent: '6.8%', color: '#F26D6D' }
]
