// 甬路品质详情面板（按设计稿：人员履约打卡 / 试验检测）

// 顶部页签：人员履约打卡、试验检测有内容，其余为占位（value 供 ScreenSegmenter 使用）
export const qualityTabs = [
    { value: 'checkin', label: '人员履约打卡' },
    { value: 'test', label: '试验检测' },
    { value: 'order', label: '质量工单' },
    { value: 'warning', label: '工程管理预警' }
]

// 打卡总览统计
export const overview = {
    title: '人员打卡总览',
    total: 1188,
    projectCount: 46,
    personCount: 345,
    insideCount: 1183,
    outsideCount: 5
}

// 年度
export const yearOptions = ['2026年', '2025年', '2024年']

// 标段筛选
export const sectionOptions = ['全部标段', '施工一标', '施工二标', '监理标']

// 人员打卡列表（scope: 范围内 / 范围外）
export const checkinList = [
    { id: 1, avatar: '万', name: '万永红', status: '正常', scope: '范围内', project: '329国道北仑富春江路至陈华段改建二期 · 施工一标', time: '11-04 10:03', source: '浙里办' },
    { id: 2, avatar: '吴', name: '吴军', status: '正常', scope: '范围内', project: '329国道北仑富春江路至陈华段改建二期 · 施工一标', time: '11-04 10:03', source: '浙里办' },
    { id: 3, avatar: '于', name: '于祥臣', status: '正常', scope: '范围内', project: '宁波舟山港穿山港区大桥二期 · 干矿互通至梅山', time: '11-04 10:03', source: '浙里办' },
    { id: 4, avatar: '刘', name: '刘华聚', status: '正常', scope: '范围外', project: 'G9221杭甬高速宁波段三期 · 第JL02标', time: '11-04 10:03', source: '浙里办' },
    { id: 5, avatar: '肖', name: '肖福春', status: '正常', scope: '范围内', project: '228国道慈溪庵东至余姚梨洲段 · 余姚大道', time: '11-04 10:03', source: '浙里办' },
    { id: 6, avatar: '兰', name: '兰新春', status: '正常', scope: '范围内', project: '228国道慈溪庵东至余姚梨洲段 · 余姚大道', time: '11-04 10:03', source: '浙里办' },
    { id: 7, avatar: '王', name: '王建华', status: '正常', scope: '范围内', project: 'S309省道鄞州区东钱湖段新建工程 · 施工二标', time: '11-04 10:03', source: '浙里办' }
]

// ── 试验检测 ─────────────────────────────────────────────────
// 试验检测直报汇总（截止 2026 年 11 月）
export const testSummary = [
    { key: 'total', label: '直报记录', value: 1907 },
    { key: 'unqualified', label: '不合格数据', value: 297 },
    { key: 'closed', label: '已闭合', value: 254 },
    { key: 'rectifying', label: '整改中', value: 43 }
]

// 检测类别分布（按直报记录）
export const testCategories = [
    { key: 'builder', value: 1148, label: '施工单位', tag: '自检' },
    { key: 'supervisor', value: 365, label: '监理单位', tag: '抽检' },
    { key: 'owner', value: 344, label: '业主单位', tag: '检测' }
]

// 不合格数据清单（status: 整改中 / 已闭合）
export const testRecords = [
    {
        id: 1,
        project: 'S312北仑至嵊州公路奉化区鄞州界至下陈段拓宽工程（沿浦至下陈段）',
        status: '整改中',
        method: '自检',
        parts: ['路基土石方', '地基承载力'],
        date: '2026-11-04',
        report: '报告一'
    },
    {
        id: 2,
        project: 'G15沈海高速宁波姜山至西坞段改扩建工程',
        status: '整改中',
        method: '抽检',
        parts: ['桥梁支座', '板式橡胶支座', '表面平整度'],
        date: '2026-11-02',
        report: '报告一'
    },
    {
        id: 3,
        project: 'G15沈海高速宁波西坞至麻岙岭段改扩建工程',
        status: '整改中',
        method: '抽检',
        parts: ['路基土石方', '压实度'],
        date: '2026-11-02',
        report: '报告一'
    },
    {
        id: 4,
        project: 'S312北仑至嵊州公路奉化区鄞州界至下陈段拓宽工程（沿浦至下陈段）',
        status: '整改中',
        method: '自检',
        parts: ['细集料', '机制砂', '亚甲蓝值'],
        date: '2026-10-31',
        report: '报告一'
    },
    {
        id: 5,
        project: 'G92杭州湾地区环线高速公路宁波好思房至戚家山段',
        status: '整改中',
        method: '业主',
        parts: ['钢结构', '钢材及焊缝无损检测', '超声'],
        date: '2026-10-26',
        report: '报告一'
    },
    {
        id: 6,
        project: '宁波舟山港疏港通道连接线工程（奉莪二通道）九峰山隧道',
        status: '已闭合',
        method: '自检',
        parts: ['隧道衬砌', '厚度检测'],
        date: '2026-10-24',
        report: '报告二'
    }
]

// ── 质量工单 ─────────────────────────────────────────────────
// 工单汇总
export const orderSummary = [
    { key: 'total', label: '工单总数', value: 1896 },
    { key: 'done', label: '已整改', value: 1890 },
    { key: 'pending', label: '整改中', value: 6 },
    { key: 'new', label: '2026年新增', value: 15 }
]

// 线索类型分布（本年度累计）
export const clueTypes = [
    { key: 'check', label: '电子打卡', value: 1608 },
    { key: 'iot', label: '物联预警', value: 163 },
    { key: 'supervise', label: '监督检查', value: 124 },
    { key: 'sub', label: '分包管理', value: 1 }
]

// 工单列表（status: 整改中 / 已整改）
export const qualityOrders = [
    {
        id: 1,
        code: '浙交工-GD-2026-140',
        status: '整改中',
        project: 'S309省道鄞州区东钱湖段新建工程',
        type: '电子打卡',
        date: '2026-09-17',
        unit: '宁波市交通工程管理中心'
    },
    {
        id: 2,
        code: '浙交工-GD-2026-134',
        status: '整改中',
        project: '228国道慈溪庵东至余姚梨洲段工程(余慈大道城市北环至周浒公路段)',
        type: '电子打卡',
        date: '2026-09-17',
        unit: '宁波市交通工程管理中心'
    },
    {
        id: 3,
        code: '浙交工-GD-2026-133',
        status: '已整改',
        project: 'G15沈海高速宁波西坞至麻岙岭段改扩建工程',
        type: '电子打卡',
        date: '2026-09-17',
        unit: '宁波市交通工程管理中心'
    },
    {
        id: 4,
        code: '浙交工-GD-2026-132',
        status: '已整改',
        project: '宁波舟山港北仑港区协和码头建设项目三期工程',
        type: '电子打卡',
        date: '2026-09-17',
        unit: '宁波市交通工程管理中心'
    },
    {
        id: 5,
        code: '浙交工-GD-2026-131',
        status: '已整改',
        project: 'G92杭州湾地区环线高速公路宁波戚家山至舟山金塘段',
        type: '电子打卡',
        date: '2026-09-17',
        unit: '宁波市交通工程管理中心'
    },
    {
        id: 6,
        code: '浙交工-GD-2026-114',
        status: '已整改',
        project: 'S314省道岔路至白溪段改建工程',
        type: '电子打卡',
        date: '2026-09-17',
        unit: '宁波市交通工程管理中心'
    }
]

// ── 工程管理预警 ─────────────────────────────────────────────
// 预警汇总
export const warningSummary = [
    { key: 'total', label: '预警总数', value: 112 },
    { key: 'checkin', label: '打卡预警', value: 103 },
    { key: 'virtual', label: '虚拟定位预警', value: 9 },
    { key: 'first10', label: '前10天未打卡', value: 13 }
]

// 预警类型分布（近三个月；percent 为环形图展示占比，按设计稿口径）
export const warningTypes = [
    { key: 'lastMonth', label: '上月打卡天数不足', value: 90, percent: 67, color: '#2f7df6' },
    { key: 'first10', label: '每月前10天未打卡', value: 13, percent: 28, color: '#22c06b' },
    { key: 'virtual', label: '虚拟定位预警', value: 9, percent: 17, color: '#8b6ff5' }
]

// 预警列表
export const warningList = [
    {
        id: 1,
        name: '肖日健',
        role: '项目经理',
        type: '上月打卡天数不足',
        project: 'G15沈海高速宁波西坞至麻岙岭段改扩建工程',
        unit: '宁波市交通工程管理中心',
        month: '2026-10月',
        date: '2026-10-11'
    },
    {
        id: 2,
        name: '范青武',
        role: '项目经理',
        type: '每月前10天未打卡',
        project: 'G9221杭甬高速宁波段三期工程威海路至柴桥段',
        unit: '宁波市交通工程管理中心',
        month: '2026-09月',
        date: '2025-09-01'
    },
    {
        id: 3,
        name: '秦连荣',
        role: '项目总监',
        type: '上月打卡天数不足',
        project: '观海卫工业区综合开发配套基础设施工程一期',
        unit: '慈溪市交通运输局',
        month: '2026-08月',
        date: '2025-09-01'
    },
    {
        id: 4,
        name: '刘华振',
        role: '副总监',
        type: '上月打卡天数不足',
        project: 'G9221杭甬高速宁波段三期工程威海路至柴桥段',
        unit: '宁波市交通工程管理中心',
        month: '2025-08月',
        date: '2025-09-01'
    },
    {
        id: 5,
        name: '叶将兵',
        role: '技术负责人',
        type: '上月打卡天数不足',
        project: '浙江省宁海县清溪水库库区复建公路工程',
        unit: '宁海县交通运输局',
        month: '2025-08月',
        date: '2025-11-03'
    }
]
