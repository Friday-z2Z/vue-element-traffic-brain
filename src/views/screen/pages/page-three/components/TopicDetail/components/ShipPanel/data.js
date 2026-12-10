// 客运船舶专题下钻面板假数据（接口对接后替换）
// 基础数据四卡 tab（企业数 / 客船数 / 从业人员 / 航线数）
export const statTabs = [
    { key: 'enterprise', label: '企业数', value: 8, unit: '家' },
    { key: 'seats', label: '客船数', value: 1000, unit: '艘' },
    { key: 'staff', label: '从业人员', value: 1000, unit: '人' },
    { key: 'routes', label: '航线数', value: 10, unit: '条' }
]

// 企业数 tab：客运企业列表
export const enterpriseColumns = ['企业名称', '类型', '船舶数', '航线数', '月客运量', '运营状态']
export const enterpriseRows = [
    { name: '宁航梅山游船', type: '水路客运', ships: 6, routes: 3, volume: '1200', status: '正常' },
    { name: '宁航梅江游船', type: '水路客运', ships: 4, routes: 2, volume: '680', status: '正常' },
    { name: '象山石浦渔港', type: '海上游船', ships: 6, routes: 3, volume: '640', status: '正常' },
    { name: '石浦通航', type: '海上游船', ships: 5, routes: 3, volume: '960', status: '正常' },
    { name: '宁海飞航客运', type: '水路客运', ships: 3, routes: 2, volume: '720', status: '正常' },
    { name: '奉化宁湖游船', type: '内河游船', ships: 3, routes: 1, volume: '160', status: '停航' }
]

// 客船数 tab：客位构成
export const seatTotal = '30,000'
export const seatTypes = [
    { name: '豪华客船', value: 22140, text: '22,140', percent: '73.8%', color: '#2D87FF' },
    { name: '客渡船', value: 4020, text: '4,020', percent: '13.4%', color: '#3ED0C0' },
    { name: '高速客船', value: 2540, text: '2,540', percent: '8.5%', color: '#FFAF63' },
    { name: '普通客船', value: 1300, text: '1,300', percent: '4.3%', color: '#9B7BF0' }
]

// 从业人员 tab：月度走势
export const staffTrend = {
    labels: ['4月', '5月', '6月', '7月', '8月', '9月', '10月'],
    values: [860, 780, 920, 840, 760, 900, 880]
}

// 航线数 tab：航线统计与航线列表
export const routeSummary = [
    { key: 'total', label: '航线总数', value: 10, unit: '条' },
    { key: 'coastal', label: '沿海', value: 6, unit: '条' },
    { key: 'inland', label: '内河', value: 4, unit: '条' }
]
export const routeColumns = ['航线名称', '类型', '所属企业', '起讫点', '里程', '日班次', '状态']
export const routeRows = [
    { name: '东钱湖环湖游', type: '内河', company: '东钱湖水上旅游', fromTo: '湖滨—湖滨', mileage: '1.26km', classes: 24, status: '开航' },
    { name: '东钱湖环湖游快线', type: '内河', company: '东钱湖水上旅游', fromTo: '湖滨—小普陀', mileage: '6.8km', classes: 6, status: '开航' },
    { name: '中远江茸观光', type: '内河', company: '余姚江旅游', fromTo: '中远江—舜江楼', mileage: '8.4km', classes: 12, status: '开航' },
    { name: '姚江两岸专线', type: '内河', company: '宁波姚江船闸', fromTo: '姚江大闸—老外滩', mileage: '7.6km', classes: 4, status: '开航' },
    { name: '石浦—檀头山汽渡', type: '沿海', company: '石浦通航', fromTo: '石浦码头—檀头山', mileage: '3.2km', classes: 36, status: '开航' },
    { name: '象山环海环岛游', type: '沿海', company: '象山环海渔光', fromTo: '石浦渔港—环岛', mileage: '22.4km', classes: 8, status: '开航' }
]

// 客运航线停开情况
export const routeBars = {
    labels: ['09-24', '09-25', '09-26', '09-27', '09-28', '09-29', '09-30'],
    online: [12, 12, 10, 12, 11, 12, 12],
    stopped: [2, 1, 4, 0, 1, 0, 0]
}

// 重点航线运行状态
export const keyRoutes = [
    { name: '东海湖环湖游', status: '开通', classes: '24班' },
    { name: '石浦—檀头山汽渡', status: '开通', classes: '36班' },
    { name: '中远江茸观光', status: '开通', classes: '12班' },
    { name: '白沙环岛观光', status: '开通', classes: '8班' },
    { name: '兰亭公园水上游', status: '停航', classes: '-班' },
    { name: '大目湾水上观光', status: '停航', classes: '-班' }
]

// 流量分析（右列）
export const flowStats = [
    {
        key: 'total',
        label: '水上客运总人次',
        value: '1.24',
        unit: '万人次',
        extraLabel: '今日客运量',
        extraValue: '26.9万人次',
        trend: '预昨日 +12.1%',
        up: true
    },
    {
        key: 'water',
        label: '水路客运量',
        value: '1.86',
        unit: '万人次',
        extraLabel: '今日车运量',
        extraValue: '8.2万车次',
        trend: '预昨日 +6.2%',
        up: true
    }
]
export const flowTrend = {
    labels: ['09-24', '09-25', '09-26', '09-27', '09-28', '09-29', '09-30'],
    volume: [1.0, 1.2, 1.4, 1.1, 1.6, 1.8, 1.5],
    passenger: [0.9, 1.0, 1.1, 0.8, 1.2, 1.3, 1.1]
}
export const companyPieTotal = '1.24'
export const companyPie = [
    { name: '东线湖水上游', value: 6800, text: '0.68万', percent: '54.8%', color: '#2D87FF' },
    { name: '宁波姚江游船', value: 3100, text: '0.31万', percent: '25%', color: '#3ED0C0' },
    { name: '豪华汽船航线', value: 2520, text: '0.25万', percent: '20.2%', color: '#FFAF63' }
]
export const topRoutes = [
    { name: '东海湖环湖游', value: 4.62 },
    { name: '石浦—檀头山汽渡', value: 3.86 },
    { name: '中远江茸观光', value: 2.15 },
    { name: '象山港环港游', value: 1.34 },
    { name: '东钱湖游湖航线', value: 1.08 },
    { name: '兰亭公园水上游', value: 0.94 }
]
