// 客运车船在线 - 预警总览数据

export const warningTotal = '1,000'

export const warningStats = [
    { key: 'total', label: '预警总数', value: '1,000', unit: '起', tone: 'blue', active: true },
    { key: 'overdue', label: '已逾期', value: '10', unit: '起', tone: 'red' },
    { key: 'handled', label: '已处理', value: '800', unit: '起', tone: 'blue' }
]

export const warningTypes = [
    { name: '客运车辆道路运输证逾期且营运', value: 190, color: '#7FA9F5' },
    { name: '营运客车道路运输证年审逾期且营运', value: 120, color: '#1E3A5F' },
    { name: '客运包车超越许可事项经营', value: 150, color: '#2D87FF' },
    { name: '客运企业经营许可证逾期且营运', value: 80, color: '#7FB2FF' },
    { name: '企业动态监控主体责任未落实(卫星定位未正常开启)', value: 80, color: '#A0AFC4' },
    { name: '企业动态监控主体责任未落实(疲劳驾驶)', value: 130, color: '#00B578' },
    { name: '企业动态监控主体责任未落实(超速驾驶)', value: 160, color: '#FF8A3D' },
    { name: '营运客车凌晨2-5点违规不停驶', value: 40, color: '#FF5A36' },
    { name: '出租司机不安全驾驶行为', value: 30, color: '#7C5CFF' },
    { name: '巡游出租车异常聚集', value: 10, color: '#B8C9E6' }
]
