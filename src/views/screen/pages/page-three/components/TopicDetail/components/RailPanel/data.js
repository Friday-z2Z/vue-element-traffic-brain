// TODO-miss: 轨道交通专题下钻面板数据（当前为 UI 图标注的假数据，接口对接后替换）

// ── 基础分析：4 张统计卡即 tab ──
export const baseTabs = [
    { key: 'company', label: '企业数', value: 1, unit: '家' },
    { key: 'train', label: '列车数', value: 358, unit: '辆' },
    { key: 'staff', label: '从业人员', value: 1000, unit: '人' },
    { key: 'line', label: '线路条数', value: 8, unit: '条' }
]

// 企业数分支：双卡 + 月度走势
export const companyCards = [
    { key: 'operators', label: '运营企业', value: 1, unit: '家', tone: 'blue', icon: 'el-icon-office-building' },
    { key: 'depots', label: '车辆段', value: 2, unit: '个', tone: 'green', icon: 'el-icon-house' }
]

export const companyTrend = {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
    values: [8, 12, 10, 14, 12, 16, 15]
}

// 列车数分支：双卡 + 各线路列车数环图
export const trainCards = [
    { key: 'trains', label: '列车数', value: 358, unit: '辆', tone: 'blue', icon: 'el-icon-truck' },
    { key: 'vehicles', label: '车辆数', value: 2146, unit: '辆', tone: 'blue', icon: 'el-icon-guide' }
]

const TRAIN_LINES = ['1号线', '2号线', '3号线', '4号线', '5号线', '6号线', '7号线', '8号线']
const TRAIN_COLORS = ['#2D87FF', '#3ED0C0', '#FFAF63', '#7B61FF', '#22C4A3', '#FF6E6E', '#4A9BFF', '#F28C28']
const TRAIN_VALUES = [72, 56, 58, 64, 38, 30, 24, 16]
const trainSum = TRAIN_VALUES.reduce((sum, value) => sum + value, 0)

export const trainPieTotal = trainSum
export const trainLineRows = TRAIN_LINES.map((name, index) => ({
    name,
    color: TRAIN_COLORS[index],
    value: TRAIN_VALUES[index],
    text: `${TRAIN_VALUES[index]} 列`,
    percent: `${((TRAIN_VALUES[index] / trainSum) * 100).toFixed(2)}%`
}))

// 从业人员分支：双卡 + 月度走势
export const staffCards = [
    { key: 'drivers', label: '司机人员', value: 600, unit: '人', tone: 'blue', icon: 'el-icon-user' },
    { key: 'others', label: '其他人员', value: 400, unit: '人', tone: 'green', icon: 'el-icon-s-custom' }
]

export const staffTrend = {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
    values: [620, 640, 660, 680, 700, 720, 740]
}

// 线路条数分支：六卡
export const lineCards = [
    { key: 'stations', label: '站点数', value: 153, unit: '座', tone: 'blue', icon: 'el-icon-location-outline' },
    { key: 'transfers', label: '换乘站数', value: 14, unit: '座', tone: 'purple', icon: 'el-icon-share' },
    { key: 'length', label: '线路总长度', value: 222, unit: '公里', tone: 'green', icon: 'el-icon-guide' },
    { key: 'coefficient', label: '换乘系数', value: 1.42, unit: '', tone: 'cyan', icon: 'el-icon-refresh' },
    { key: 'density', label: '站点密度', value: 0.69, unit: '座/公里', tone: 'green', icon: 'el-icon-data-line' },
    { key: 'network', label: '线网密度', value: 0.23, unit: '公里/平方公里', tone: 'blue', icon: 'el-icon-map-location' }
]

// ── 运行指标分析：三页签 ──
export const metricOptions = [
    { value: 'volume', label: '客运量' },
    { value: 'intensity', label: '客流强度' },
    { value: 'length', label: '线路长度' }
]

export const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

export const metricViews = {
    volume: {
        label: '全网客运量',
        value: '128.6',
        unit: '万人次/日',
        mom: '+7.3%',
        momUp: true,
        yoy: '-2.1%',
        yoyUp: false,
        barName: '客运量',
        lineName: '环比增速',
        bar: [8.2, 9.1, 10.4, 9.8, 11.2, 12.6, 12.1, 11.8, 10.9, 11.5, 12.8, 14.2],
        line: [-2.1, 3.2, 8.5, -1.5, 6.8, 9.2, 1.4, -0.6, 5.2, 4.1, 6.5, 8.8]
    },
    intensity: {
        label: '全网客流强度',
        value: '1.2',
        unit: '万人次/公里·日',
        mom: '+4.6%',
        momUp: true,
        yoy: '-1.8%',
        yoyUp: false,
        barName: '客流强度',
        lineName: '环比增速',
        bar: [0.8, 0.9, 1.0, 0.95, 1.05, 1.15, 1.2, 1.18, 1.1, 1.15, 1.22, 1.26],
        line: [1.8, 4.2, 6.1, -0.8, 5.4, 7.2, 2.1, -0.4, 4.6, 3.8, 5.9, 7.4]
    },
    length: {
        label: '运营线路长度',
        value: '222',
        unit: '公里',
        mom: '+2.4%',
        momUp: true,
        yoy: '+10.2%',
        yoyUp: true,
        barName: '线路长度',
        lineName: '环比增速',
        bar: [180, 180, 186, 196, 196, 204, 204, 212, 212, 218, 218, 222],
        line: [0, 0, 3.3, 5.4, 0, 4.1, 0, 3.9, 0, 2.8, 0, 1.8]
    }
}

// ── 右列：线路分析 / 站点分析双页签 ──
export const lineOptions = ['1号线', '2号线', '3号线', '4号线', '5号线', '6号线', '7号线', '8号线']
export const periodOptions = [
    { value: 'month', label: '月' },
    { value: 'year', label: '年' }
]
export const dayOptions = [
    { value: 'all', label: '全天' },
    { value: 'morning', label: '早高峰' },
    { value: 'evening', label: '晚高峰' },
    { value: 'flat', label: '平峰' }
]
export const hourLabels = ['0:00', '2:00', '4:00', '6:00', '8:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']
export const periodModeOptions = [
    { value: 'hour', label: '按时' },
    { value: 'day', label: '按日' }
]
export const stationTypeOptions = ['全部站点类型', '公交站点', '共自行车服务网点', '共享单车', '共享电单车']

// 线路分析：双卡 + 时段走势 + 并站并线 + 客流OD
export const lineStats = [
    { key: 'volume', label: '线路客运量', value: '3,128', unit: '人次' },
    { key: 'classes', label: '发车班次', value: '312', unit: '次' }
]

export const linePeriodTrend = [180, 120, 90, 150, 260, 380, 420, 360, 340, 380, 420, 300]

export const interchangeColumns = ['站站名', '并站高度', '并站数量', '共用公交站点']
export const interchangeRows = [
    { name: '鼓楼站', height: '1100m', count: 4, station: '鼓楼公交站' },
    { name: '东门口站', height: '1110m', count: 2, station: '东门口公交站' },
    { name: '天一广场站', height: '964m', count: 3, station: '天一广场公交站' },
    { name: '城隍庙站', height: '1060m', count: 5, station: '城隍庙公交站' }
]

export const odColumns = ['起始地', '到达地', '客运量']
export const odRows = [
    { from: '海曙区', to: '海曙区', value: 400 },
    { from: '海曙区', to: '鄞州区', value: 320 },
    { from: '鄞州区', to: '海曙区', value: 260 },
    { from: '鄞州区', to: '鄞州区', value: 180 },
    { from: '海曙区', to: '江北区', value: 150 }
]

// 站点分析：三卡 + 人数走势 + 站点接驳效率
export const stationStats = [
    { key: 'in', label: '进站量', value: '2,453', unit: '人次', tone: 'blue' },
    { key: 'out', label: '出站客运量', value: '1,231', unit: '人次', tone: 'blue' },
    { key: 'transfer', label: '换乘客运量', value: '1,235', unit: '人次', tone: 'orange' }
]

export const stationTrend = [220, 150, 100, 180, 300, 420, 460, 400, 380, 420, 460, 340]

export const accessCards = [
    { key: 'bus', label: '公交站点', value: 2, unit: '个', tone: 'blue', icon: 'el-icon-truck' },
    { key: 'bike', label: '公共自行车服务网点', value: 1, unit: '个', tone: 'blue', icon: 'el-icon-location-outline' },
    { key: 'shared', label: '共享单车', value: 60, unit: '辆', tone: 'green', icon: 'el-icon-guide' },
    { key: 'ebike', label: '共享电单车', value: 30, unit: '辆', tone: 'purple', icon: 'el-icon-place' }
]

// 站点接驳效率第二行筛选（C口 / 圈选范围）
export const gateOptions = ['C口', 'A口', 'B口', 'D口']
export const rangeOptions = ['500范围', '1000范围', '1500范围']

export const accessColumns = ['站点名称', '站点类型', '距离', '换乘时间']
export const accessRows = [
    { name: '公交地铁X线站', type: '公交站点', distance: '10m', time: '15秒' },
    { name: '公共自行车服务网点XXX(0000)', type: '公共自行车服务网点', distance: '80m', time: '25秒' },
    { name: '共享单车停放点XXX(0000)', type: '共享单车', distance: '120m', time: '25秒' },
    { name: '共享电单车停放点XXX(0000)', type: '共享电单车', distance: '130m', time: '35秒' },
    { name: '共享电单车停放点XXX(0001)', type: '公交站点', distance: '150m', time: '35秒' }
]
