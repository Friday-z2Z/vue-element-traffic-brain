// 两客车专题下钻面板数据（当前为 UI 图标注的假数据，接口对接后替换）
import maintainerIcon from '@/assets/page-three/icon-maintainer.png'
import vehicleIcon from '@/assets/page-three/icon-vehicle.png'
import enterpriseIcon from '@/assets/page-three/icon-enterprise.png'

// 运力规模总览：顶部蓝色大卡 3 项（图标用 PNG 资源，对齐共享单车基础分析）
export const capacityBigStats = [
    { key: 'staff', label: '从业人员', value: '2,000', unit: '人', icon: maintainerIcon },
    { key: 'vehicles', label: '备案车辆', value: '1,600', unit: '辆', icon: vehicleIcon },
    { key: 'company', label: '营运公司', value: '10', unit: '家', icon: enterpriseIcon }
]

// 运力规模总览：班车 / 包车两张横向小卡（图标 + 2×2 数据网格）
export const coachCards = [
    {
        key: 'bus',
        name: '班车',
        icon: 'el-icon-truck',
        tone: 'blue',
        items: [
            { label: '从业人员', value: '1,200', unit: '人' },
            { label: '备案车辆', value: '950', unit: '辆' },
            { label: '营运公司', value: '6', unit: '家' },
            { label: '班车线路数', value: '250', unit: '条' }
        ]
    },
    {
        key: 'charter',
        name: '包车',
        icon: 'el-icon-truck',
        tone: 'orange',
        items: [
            { label: '从业人员', value: '800', unit: '人' },
            { label: '备案车辆', value: '650', unit: '辆' },
            { label: '营运公司', value: '4', unit: '家' },
            { label: '包车班次总数', value: '800', unit: '班' }
        ]
    }
]

// 安全码分析：蓝码率与三色码分布
export const safetyRate = '86%'
export const safetyTypes = [
    { name: '蓝码', value: 102, percent: '86%', color: '#2D87FF' },
    { name: '黄码', value: 10, percent: '9.0%', color: '#FFAF63' },
    { name: '红码', value: 6, percent: '5%', color: '#EF4F6D' }
]

// 区县市运力分析：横向堆叠条形（班车 / 包车），行尾为合计
export const districtBars = {
    districts: ['海曙区', '江北区', '镇海区', '北仑区', '鄞州区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县'],
    bus: [110, 84, 58, 78, 96, 50, 66, 43, 32, 26],
    charter: [54, 42, 28, 38, 48, 25, 34, 22, 17, 14],
    totals: [164, 126, 86, 116, 144, 75, 100, 65, 49, 40]
}

// 线路分析：统计卡（带图标块）
export const lineStats = [
    { key: 'charter', label: '包车备案趟次数', value: '800', unit: '趟', icon: 'el-icon-truck', tone: 'green' },
    { key: 'route', label: '客运线路班次', value: '200', unit: '班次', icon: 'el-icon-office-building', tone: 'blue' }
]
// 备案趟次按里程分布
export const mileageBars = {
    labels: ['<400km', '400-600km', '600-800km', '>800km'],
    values: [320, 180, 160, 140]
}

// 两客车预警分析（87 预警事件）
export const coachWarningTotal = 87
export const coachWarningTypes = [
    { name: '客运车辆未取得凭证证明且营运', value: 18, color: '#2D87FF' },
    { name: '客运车辆未按起始凭证证明且营运', value: 14, color: '#66B5FF' },
    { name: '客运企业没有平台凭证证明且营运', value: 12, color: '#40B4A5' },
    { name: '企业动态监控主体责任未落实（卫星定位未上线）', value: 16, color: '#FFAF63' },
    { name: '企业动态监控主体责任未落实（疲劳驾驶）', value: 10, color: '#9B7BF0' },
    { name: '企业动态监控主体责任未落实（超速驾驶）', value: 9, color: '#F26D6D' },
    { name: '普通运营车辆 2-5 日车速不得停驶', value: 8, color: '#2FBF9B' }
]

// 客运量与应急提醒（卡片标签与接口字段对齐，数值由 passengers/overview 提供）
export const volumeStats = [
    { key: 'monthTotal', label: '本月客运量', value: '-', unit: '万人次', trend: '环比 -', up: true },
    { key: 'yearTotal', label: '本年累计客运量', value: '-', unit: '万人次', trend: '同比 -', up: true },
    { key: 'tripCount', label: '本年备案趟次', value: '-', unit: '趟', trend: '同比 -', up: true }
]
export const volumeTrend = {
    labels: ['12月', '1月', '2月', '3月', '4月', '5月'],
    bus: [1.6, 1.5, 1.2, 1.35, 1.5, 1.62],
    charter: [0.1, 0.12, 0.1, 0.15, 0.12, 0.16]
}
