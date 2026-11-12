// 甬路品质详情面板（按设计稿：人员履约打卡）

// 顶部页签：仅「人员履约打卡」有内容，其余为占位（value 供 ScreenSegmenter 使用）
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
