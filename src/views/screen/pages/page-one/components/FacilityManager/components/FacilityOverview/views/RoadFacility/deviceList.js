// 设施设备清单弹窗数据（公路/港航共用）

export const listStats = [
    { key: 'type', label: '设备', aside: '共 10,165 处', value: '9', unit: '类', tone: 'blue' },
    { key: 'online', label: '在线', value: '4,165', unit: '处', tone: 'cyan' },
    { key: 'offline', label: '离线', value: '45', unit: '处', tone: 'red' },
    { key: 'rate', label: '平均在线率', value: '98.9', unit: '%', tone: 'blue' }
]

export const scopeOptions = [
    { label: '公路口径', value: 'road' },
    { label: '港航口径', value: 'port' }
]

export const deviceTypeOptions = [
    { label: '全部设备类型', value: 'all' },
    { label: '公路通信卡口设备', value: '公路通信卡口设备' },
    { label: '桥梁结构监测设备', value: '桥梁结构监测设备' },
    { label: '公路多功能交汇站点', value: '公路多功能交汇站点' },
    { label: '公路边坡监测设备', value: '公路边坡监测设备' },
    { label: '公路隧道机电设备', value: '公路隧道机电设备' },
    { label: '公路治超非现场执法点', value: '公路治超非现场执法点' },
    { label: '大件运输车辆动态超限检测', value: '大件运输车辆动态超限检测' }
]

export const districtOptions = [
    { label: '全部区县', value: 'all' },
    { label: '鄞州区', value: '鄞州区' },
    { label: '北仑区', value: '北仑区' },
    { label: '余姚市', value: '余姚市' },
    { label: '奉化区', value: '奉化区' },
    { label: '江北区', value: '江北区' },
    { label: '海曙区', value: '海曙区' },
    { label: '象山县', value: '象山县' },
    { label: '镇海区', value: '镇海区' }
]

export const statusOptions = [
    { label: '全部状态', value: 'all' },
    { label: '在线', value: 'online' },
    { label: '离线', value: 'offline' }
]

export const deviceColumns = [
    { key: 'index', label: '序号', flex: 0.45 },
    { key: 'code', label: '设备编号', flex: 1.05 },
    { key: 'name', label: '设备名称', flex: 1.7 },
    { key: 'type', label: '设备类型', flex: 1.55 },
    { key: 'district', label: '所属区县', flex: 0.7 },
    { key: 'route', label: '所属路线', flex: 1.1 },
    { key: 'location', label: '安装位置', flex: 1.45 },
    { key: 'network', label: '联网状态', flex: 0.7 },
    { key: 'rate', label: '在线率', flex: 0.65 },
    { key: 'time', label: '最近上报', flex: 1.25 },
    { key: 'status', label: '状态', flex: 0.55 },
    { key: 'action', label: '操作', flex: 0.55 }
]

export const detailItems = [
    { key: 'code', label: '设备编号' },
    { key: 'name', label: '设备名称' },
    { key: 'type', label: '设备类型' },
    { key: 'district', label: '所属区县' },
    { key: 'route', label: '所属路线' },
    { key: 'location', label: '安装位置' },
    { key: 'network', label: '联网状态' },
    { key: 'rate', label: '在线率' },
    { key: 'time', label: '最近上报' },
    { key: 'status', label: '状态' }
]

export const deviceRows = [
    {
        id: 1,
        code: 'NB-KK-0342',
        name: 'G15 沈海高速鄞州段 K12 号',
        type: '公路通信卡口设备',
        district: '鄞州区',
        route: 'G15 沈海高速',
        location: 'K1426+300 主线右侧',
        network: '在线',
        online: true,
        rate: '99.8%',
        time: '2026-10-17 08:56',
        status: '正常'
    },
    {
        id: 2,
        code: 'NB-GL-0128',
        name: '甬江特大桥主桥结构监测点',
        type: '桥梁结构监测设备',
        district: '北仑区',
        route: 'S1 甬台温高速',
        location: '主跨跨中箱梁内',
        network: '在线',
        online: true,
        rate: '99.9%',
        time: '2026-10-17 08:55',
        status: '正常'
    },
    {
        id: 3,
        code: 'NB-JD-0086',
        name: '杭甬高速 K78 交汇站点',
        type: '公路多功能交汇站点',
        district: '余姚市',
        route: 'G92 杭甬高速',
        location: 'K78+120 路侧',
        network: '在线',
        online: true,
        rate: '99.2%',
        time: '2026-10-17 08:54',
        status: '正常'
    },
    {
        id: 4,
        code: 'NB-BP-0031',
        name: '甬金高速边坡监测 3 号点',
        type: '公路边坡监测设备',
        district: '奉化区',
        route: 'S24 甬金高速',
        location: 'K36+450 左侧边坡',
        network: '离线',
        online: false,
        rate: '94.1%',
        time: '2026-10-16 17:22',
        status: '离线'
    },
    {
        id: 5,
        code: 'NB-SD-0074',
        name: '四明山隧道机电监控主机',
        type: '公路隧道机电设备',
        district: '余姚市',
        route: 'S213 省道',
        location: '四明山隧道右洞',
        network: '在线',
        online: true,
        rate: '98.6%',
        time: '2026-10-17 08:52',
        status: '正常'
    },
    {
        id: 6,
        code: 'NB-ZC-0019',
        name: '329 国道望海路起点',
        type: '公路治超非现场执法点',
        district: '北仑区',
        route: 'G329 国道',
        location: 'K18+600 双向',
        network: '在线',
        online: true,
        rate: '99.5%',
        time: '2026-10-17 08:50',
        status: '正常'
    },
    {
        id: 7,
        code: 'NB-DJ-0057',
        name: '宁波北收费站 ETC 门架',
        type: '大件运输车辆动态超限检测',
        district: '江北区',
        route: 'G1504 绕城高速',
        location: '宁波北互通',
        network: '离线',
        online: false,
        rate: '91.3%',
        time: '2026-10-15 21:40',
        status: '离线'
    },
    {
        id: 8,
        code: 'NB-KK-0511',
        name: 'G228 海曙段卡口 05 号',
        type: '公路通信卡口设备',
        district: '海曙区',
        route: 'G228 国道',
        location: 'K12+900 东西',
        network: '在线',
        online: true,
        rate: '99.6%',
        time: '2026-10-17 08:57',
        status: '正常'
    },
    {
        id: 9,
        code: 'NB-GL-0203',
        name: '象山港大桥斜拉索监测',
        type: '桥梁结构监测设备',
        district: '象山县',
        route: 'S19 甬莞高速',
        location: '主桥 9 号索塔',
        network: '在线',
        online: true,
        rate: '99.4%',
        time: '2026-10-17 08:53',
        status: '正常'
    },
    {
        id: 10,
        code: 'NB-JD-0112',
        name: '甬舟高速 K21 交汇站点',
        type: '公路多功能交汇站点',
        district: '镇海区',
        route: 'S20 甬舟高速',
        location: 'K21+380 中央分隔带',
        network: '在线',
        online: true,
        rate: '98.9%',
        time: '2026-10-17 08:51',
        status: '正常'
    }
]

export const tableTotal = 10165
export const tablePageSize = 10
export const tableTotalPages = 1017
