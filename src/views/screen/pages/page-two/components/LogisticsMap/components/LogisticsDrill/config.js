// 物流图谱弹窗的静态结构。数值全部由接口回填，不使用原型演示数据。
export const FACILITY_TYPES = [
    { key: 'road', label: '公路' },
    { key: 'water', label: '水路' },
    { key: 'rail', label: '铁路' },
    { key: 'air', label: '民航' },
    { key: 'postal', label: '邮政' }
]

export const DISTRICT_TABS = [{ key: 'all', label: '全部', type: '' }].concat(FACILITY_TYPES)

export const FACILITY_CONFIG = {
    road: {
        title: '公路货运场站',
        analysis: '统计全市公路货运场站、运营企业、占地面积与物流节点，并按货物运输种类分析货运量、发送量及月度变化趋势。',
        stats: [
            ['facilityCount', '全市场站数', '个'], ['enterpriseCount', '运营企业数', '家'],
            ['area', '占地面积', '万㎡'], ['nodeCount', '物流节点数', '个']
        ],
        charts: [
            { kind: 'bar', title: '公路货物运输量/发送量(分货种)', source: 'cargoTypeVolume' },
            { kind: 'line', title: '公路场站运输量月度趋势', source: 'volumeMonthly' }
        ],
        table: { title: '公路货运场站明细', name: '场站名称', volume: '年运输量(万吨)', enterprise: true }
    },
    rail: {
        title: '铁路货运场站',
        analysis: '统计铁路货运场站数量，并按主要货物、月度及区县分析铁路货运量、发送量和场站吞吐量变化。',
        stats: [['facilityCount', '铁路场站总数', '个'], ['freightStationCount', '铁路货运场站数', '个']],
        charts: [
            { kind: 'bar', title: '主要货物铁路货运量/发送量', source: 'cargoTypeVolume' },
            { kind: 'line', title: '场站主要货物运输量/发送量月度趋势', source: 'volumeMonthly' },
            { kind: 'line', title: '按月各区县铁路货运场站吞吐量趋势', source: 'volumeRegionMonthly' }
        ],
        table: { title: '铁路货运场站明细', name: '场站名称', volume: '年吞吐量(万吨)' }
    },
    water: {
        title: '水路货运场站',
        analysis: '统计港口、码头及万吨级企业数量，并按主要货种和月度分析水路货运量、发送量与码头吞吐量。',
        stats: [['portCount', '港口数', '个'], ['dockCount', '码头数', '座'], ['largeEnterpriseCount', '万吨级企业数', '家']],
        charts: [
            { kind: 'bar', title: '主要货种水路货运量/发送量', source: 'cargoTypeVolume' },
            { kind: 'line', title: '各港口码头吞吐量按月趋势', source: 'volumeMonthly' }
        ],
        table: { title: '主要码头明细', name: '码头名称', volume: '年吞吐量(万吨)' }
    },
    air: {
        title: '民航货运场站',
        analysis: '统计民航货邮吞吐量，并按货种和月度分析民航货邮运输结构及变化趋势。',
        stats: [['cargoMailVolume', '年货邮吞吐量', '万吨'], ['waterFreightVolume', '水路货运量', '万吨']],
        charts: [
            { kind: 'pie', title: '民航货邮货种运输量占比', source: 'airCargoShare' },
            { kind: 'line', title: '民航货邮吞吐量月度趋势', source: 'airMonthly' }
        ]
    },
    postal: {
        title: '邮政快递',
        analysis: '统计邮政业务总量与快递业务量，并分析两项指标的月度变化趋势。',
        stats: [['businessAmount', '邮政业务总量', '亿元'], ['expressVolume', '快递业务量', '亿件']],
        charts: [
            { kind: 'line', title: '邮政业务总量月度趋势', source: 'postalBusinessMonthly' },
            { kind: 'line', title: '快递业务量月度趋势', source: 'postalExpressMonthly' }
        ]
    }
}

export const VOLUME_TABS = [
    {
        label: '货运量分析',
        analysis: '按公路、水路、铁路和航空运输方式展示年度货运量对比，并分析本年度各月货运量变化。',
        charts: [
            { kind: 'line', title: '各运输方式年度货运量对比', source: 'annual' },
            { kind: 'line', title: '各运输方式月度货运量对比(本年度)', source: 'monthly' }
        ]
    },
    {
        label: '危险货物分析',
        analysis: '对危险货物道路运输进行专项统计，分析各区县运输量、车辆日均流量、市域内外流向、高频线路及货类占比。',
        stats: [['年运输量', '万吨'], ['日均流量', '辆'], ['涉及区县', '个'], ['高频线路', '条']],
        charts: [
            { kind: 'bar', title: '各区县危货道路运输量统计(按年)', source: 'dangerRegionVolumeYearly' },
            { kind: 'hbar', title: '各区县危货道路运输量排名(本年度)', source: 'dangerRegionVolumeRank' },
            { kind: 'bar', title: '各区县危险运输车辆日均流量统计(按年)', source: 'dangerRegionTripsYearly' },
            { kind: 'hbar', title: '各区县危险运输车辆日均流量排名(本年度)', source: 'dangerRegionTripsRank' },
            { kind: 'line', title: '危货市域内部运输量(按年)', source: 'dangerInternalTrend' },
            { kind: 'line', title: '危货市外流入量(按年)', source: 'dangerInboundTrend' },
            { kind: 'line', title: '危货流向市外量(按年)', source: 'dangerOutboundTrend' },
            { kind: 'hbar', title: '全市危险运输高频线路分布 TOP8', source: 'dangerHotRoutes' },
            { kind: 'bar', title: '危货市外运输情况统计(按年)', source: 'dangerOutboundStats' },
            { kind: 'pie', title: '危险货物流向构成占比(本年度)', source: 'dangerFlowShare' }
        ]
    },
    {
        label: '舟山港吞吐量分析',
        analysis: '统计宁波舟山港年度货物吞吐量，并按主要货类对比多年度吞吐量变化。',
        charts: [
            { kind: 'line', title: '宁波舟山港年度货物吞吐量', source: 'throughputTotal' },
            { kind: 'bar', title: '宁波舟山港分货类吞吐量对比(多年度)', source: 'throughputByCargo' }
        ]
    }
]

export const TURNOVER_TABS = [
    {
        label: '周转量分析',
        analysis: '统计宁波市域货物周转量，按公路、水路运输方式和区县划分，展示年度多年度曲线对比与当年月度曲线。',
        charts: [
            { kind: 'bar', title: '各区县周转量统计(公路/水路)', source: 'region' },
            { kind: 'line', title: '公路/水路年度周转量对比', source: 'annual' },
            { kind: 'line', title: '月度周转量趋势(本年度)', source: 'monthly' }
        ]
    },
    {
        label: '多式联运分析',
        analysis: '统计海铁联运、海河联运运量，按年度与月度划分，分析多年度运量对比和本年度运量节奏。',
        stats: [['海铁联运量', '万标箱'], ['海铁同比', '%'], ['海河联运量', '万标箱'], ['海河同比', '%'], ['占集装箱吞吐量', '%']],
        charts: [
            { kind: 'bar', title: '多式联运年度运量对比（万标箱）', source: 'multimodalAnnual' },
            { kind: 'line', title: '多式联运月度运量趋势（本年度）', source: 'multimodalMonthly' }
        ]
    }
]

export const CARGO_TABLES = [
    {
        title: '客货邮·站点年月运输量统计',
        cols: ['站点名称', '层级', '本月运输量(件)', '年度累计(万件)'],
        detailType: 'postStation',
        source: 'postStations'
    },
    {
        title: '客货邮·物流线路信息表',
        cols: ['线路名称', '起讫点', '本月业务量(万件)', '线路密度(站/条)'],
        detailType: 'postLane',
        source: 'postRoutes'
    }
]

export const EMPTY_STATS = items => items.map(([label, unit]) => ({ label, unit, value: '-' }))

export const DETAIL_CONFIG = {
    road: {
        title: '场站基础信息', source: '运政 · 公路货运场站库', chart: '近 12 个月场站吞吐量（万吨）',
        stats: [['设计能力', '万吨/年'], ['当前吞吐', '万吨'], ['产能利用率', '%'], ['场站等级', '']],
        tables: [
            { title: '近期作业明细', cols: ['日期', '进场车次', '出场车次', '作业量(吨)', '利用率'] },
            { title: '分货类吞吐', cols: ['货类', '吞吐量(万吨)', '占比', '同比'] }
        ]
    },
    water: {
        title: '码头基础信息', source: '港航 · 码头库', chart: '近 12 个月码头吞吐量（万吨）',
        stats: [['泊位数', '个'], ['靠泊能力', '万吨级'], ['设计吞吐', '万吨/年'], ['当前吞吐', '万吨']],
        tables: [
            { title: '泊位与作业', cols: ['泊位', '靠泊能力', '本月靠泊', '平均在港'] },
            { title: '分货类吞吐', cols: ['货类', '吞吐量(万吨)', '占比', '同比'] }
        ]
    },
    rail: {
        title: '铁路场站基础信息', source: '铁路 · 货运场站库', chart: '近 12 个月到发量（万吨）',
        stats: [['到发线', '条'], ['货场面积', '万平方米'], ['设计到发量', '万吨/年'], ['当前到发量', '万吨']],
        tables: [
            { title: '近期到发明细', cols: ['日期', '到达列数', '发送列数', '到发量(吨)', '产能利用率'] },
            { title: '分货类到发', cols: ['货类', '到发量(万吨)', '占比', '同比'] }
        ]
    },
    district: {
        title: '区县场站概况', source: '运政 + 港航 · 场站库', chart: '近 12 个月本区县场站吞吐（万吨）',
        stats: [['场站数', '个'], ['设计能力', '万吨/年'], ['当前吞吐', '万吨'], ['占全市', '%']],
        tables: [
            { title: '本区县场站清单', cols: ['场站名称', '类型', '设计能力(万吨/年)', '当前吞吐(万吨)'] },
            { title: '分类型场站数', cols: ['类型', '场站数', '设计能力', '占比'] }
        ]
    },
    postStation: {
        title: '站点信息', source: '邮政管理 · 客货邮站点', chart: '近 12 个月站点运输量（吨）',
        stats: [['月运输量', '吨'], ['服务线路', '条'], ['客运班次', '班/日'], ['站点类型', '']],
        tables: [
            { title: '年月运输量', cols: ['月份', '运输量(吨)', '客运班次', '带货量(吨)'] },
            { title: '服务线路', cols: ['线路', '起讫点', '里程(km)', '班次'] }
        ]
    },
    postLane: {
        title: '线路信息', source: '邮政管理 · 客货邮线路', chart: '近 12 个月线路带货量（吨）',
        stats: [['里程', '公里'], ['日班次', '班'], ['月带货量', '吨'], ['承运主体', '']],
        tables: [
            { title: '线路运输量', cols: ['月份', '班次', '客运量(人)', '带货量(吨)'] },
            { title: '沿线站点', cols: ['站点', '类型', '距起点(km)', '停靠'] }
        ]
    }
}
