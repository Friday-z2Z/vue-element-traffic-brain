export const riskTabs = ['经营资质', '红码', '处罚次数']

export const riskFilters = [
    '全部115',
    '港口危货',
    '危货',
    '交建',
    '维修培培',
    '两客',
    '重载普货'
]

export const riskStats = [
    { key: 'pending', label: '待核查预警', value: '73', unit: '条', note: '本期共 139 条', tone: 'blue' },
    { key: 'enterprise', label: '涉及企业', value: '137', unit: '家', note: '紧急 65条', tone: 'orange' }
]

const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
    const value = Math.floor(Math.random() * 16)
    return (char === 'x' ? value : (value & 0x3) | 0x8).toString(16)
})

const penaltyRecord = (date, desc, amount) => ({ id: uuid(), date, desc, amount })

const baseRow = {
    logo: '甬运',
    code: '91330200MA2A1000000',
    type: '两客',
    district: '海曙区',
    warningType: '经营资质',
    status: '正常经营',
    score: 90,
    warningId: 'YJ20261100',
    triggerTime: '2026-11-01 08:00',
    certificate: '道路旅客运输经营许可证',
    authority: '市道路运输管理服务中心',
    certificateNo: '浙交运营甬字330227087',
    expireDate: '2026-06-26',
    businessType: '两客（班线客运与包车客运）',
    codeType: '危运企业码',
    redType: '危运',
    currentColor: '红码（紧急）',
    rule: '依据车辆动态监控、违法违章、事故情况综合评定'
}

export const riskRows = [
    {
        ...baseRow,
        name: '宁波梅山恒达长途客运有限公司',
        logo: '梅山',
        desc: '道路旅客运输经营许可证已于 129 天前到期',
        tag: '紧急',
        time: '11-02 11:07',
        expiredDays: 129
    },
    {
        ...baseRow,
        name: '宁波象山海正大车维修有限公司',
        logo: '海正',
        type: '维修',
        district: '象山县',
        warningId: 'YJ20261101',
        triggerTime: '2026-11-01 09:12',
        desc: '机动车维修经营备案已于 11 天前到期',
        tag: '紧急',
        time: '11-02 10:57',
        expiredDays: 11,
        certificate: '机动车维修经营备案',
        authority: '象山县道路运输管理所',
        certificateNo: '甬维备330225018',
        expireDate: '2026-10-22',
        businessType: '一类机动车维修'
    },
    {
        ...baseRow,
        name: '宁波拓宝兴业仓储有限公司',
        logo: '拓宝',
        type: '港口危货',
        district: '北仑区',
        warningId: 'YJ20261102',
        triggerTime: '2026-10-31 15:20',
        desc: '港口经营许可证已于 83 天前到期',
        tag: '紧急',
        time: '11-01 14:14',
        expiredDays: 83,
        certificate: '港口经营许可证',
        authority: '市港航管理服务中心',
        certificateNo: '浙港经甬字330206031',
        expireDate: '2026-07-10',
        businessType: '港口货物仓储'
    },
    {
        ...baseRow,
        name: '宁波海城威危险品物流集团有限公司',
        logo: '海城',
        type: '危货',
        district: '镇海区',
        warningId: 'YJ20261103',
        triggerTime: '2026-10-31 10:08',
        desc: '道路货物运输经营许可证已于 81 天前到期',
        tag: '紧急',
        time: '11-01 10:21',
        expiredDays: 81,
        certificate: '道路货物运输经营许可证',
        authority: '市道路运输管理服务中心',
        certificateNo: '浙交运危甬字330211026',
        expireDate: '2026-07-12',
        businessType: '危险货物运输'
    },
    {
        ...baseRow,
        name: '宁波交联众驾驶员培训有限公司',
        logo: '交联',
        type: '维修培培',
        district: '鄞州区',
        warningId: 'YJ20261104',
        triggerTime: '2026-10-30 08:36',
        desc: '机动车驾驶员备案已于 62 天前到期',
        tag: '紧急',
        time: '11-01 09:28',
        expiredDays: 62,
        certificate: '机动车驾驶员培训备案',
        authority: '鄞州区道路运输管理所',
        certificateNo: '甬驾培330212044',
        expireDate: '2026-08-31',
        businessType: '机动车驾驶员培训'
    },
    {
        ...baseRow,
        name: '宁波甬正大交通建设有限公司',
        logo: '甬正',
        type: '交建',
        district: '奉化区',
        warningId: 'YJ20261105',
        triggerTime: '2026-11-01 13:20',
        desc: '建筑业企业资质证书已于 46 天前到期',
        tag: '一般',
        time: '11-02 12:35',
        expiredDays: 46,
        certificate: '建筑业企业资质证书',
        authority: '市住建局',
        certificateNo: 'D3330213064',
        expireDate: '2026-09-18',
        businessType: '公路工程施工总承包'
    },
    {
        ...baseRow,
        name: '宁波海通达运输有限公司',
        logo: '海通',
        district: '江北区',
        warningId: 'YJ20261106',
        triggerTime: '2026-10-31 16:05',
        desc: '道路运输经营许可证已于 33 天前到期',
        tag: '一般',
        time: '11-01 15:42',
        expiredDays: 33,
        certificate: '道路运输经营许可证',
        authority: '江北区道路运输管理所',
        certificateNo: '浙交运甬字330205072',
        expireDate: '2026-10-01',
        businessType: '普通货物运输'
    },
    {
        ...baseRow,
        name: '宁波宁通泰路桥工程股份有限公司',
        logo: '宁通',
        type: '交建',
        district: '余姚市',
        warningId: 'YJ20261107',
        triggerTime: '2026-11-01 18:20',
        desc: '建筑业企业资质证书已于 27 天前到期',
        tag: '紧急',
        time: '11-02 18:49',
        expiredDays: 27,
        certificate: '建筑业企业资质证书',
        authority: '余姚市住建局',
        certificateNo: 'D3330281066',
        expireDate: '2026-10-07',
        businessType: '桥梁工程专业承包'
    },
    {
        ...baseRow,
        name: '宁波海山联众货运有限公司',
        logo: '海联',
        district: '慈溪市',
        warningId: 'YJ20261108',
        triggerTime: '2026-10-31 11:12',
        desc: '道路经营许可证已于 23 天前到期',
        tag: '一般',
        time: '11-01 10:56',
        expiredDays: 23,
        certificate: '道路经营许可证',
        authority: '慈溪市道路运输管理所',
        certificateNo: '浙交运甬字330282091',
        expireDate: '2026-10-10',
        businessType: '普通货物运输'
    },
    {
        ...baseRow,
        name: '宁波鑫兴机动车检测有限公司',
        logo: '鑫兴',
        type: '维修',
        district: '宁海县',
        warningId: 'YJ20261109',
        triggerTime: '2026-11-01 12:40',
        desc: '机动车检验检测机构资质证书已于 22 天前到期',
        tag: '一般',
        time: '11-02 13:03',
        expiredDays: 22,
        certificate: '机动车检验检测机构资质证书',
        authority: '宁海县市场监管局',
        certificateNo: '甬检330226017',
        expireDate: '2026-10-11',
        businessType: '机动车检验检测'
    }
]

export const redCodeRows = [
    {
        ...baseRow,
        name: '宁波三江供应链管理有限公司',
        logo: '三江',
        type: '危货',
        district: '北仑区',
        warningType: '红码预警',
        warningId: 'YJ20261116',
        triggerTime: '2026-11-01 09:18',
        desc: '经营过程中被赋红码，已持续 45天',
        highlight: '45天',
        tag: '紧急',
        time: '11-02 11:07',
        expiredDays: 45,
        certificate: '道路运输经营许可证',
        authority: '北仑区道路运输管理所',
        certificateNo: '浙交运危甬字330206056',
        expireDate: '2026-11-01',
        businessType: '危险货物运输'
    },
    {
        ...baseRow,
        name: '宁波海达危险品运输有限公司',
        logo: '海达',
        type: '危货',
        district: '镇海区',
        warningType: '红码预警',
        warningId: 'YJ20261111',
        triggerTime: '2026-11-01 20:15',
        desc: '经营过程中被赋红码，已持续 32天',
        highlight: '32天',
        tag: '紧急',
        time: '11-02 10:42',
        expiredDays: 32,
        certificate: '道路货物运输经营许可证',
        authority: '镇海区道路运输管理所',
        certificateNo: '浙交运危甬字330211038',
        expireDate: '2026-11-05',
        businessType: '危险货物运输'
    },
    {
        ...baseRow,
        name: '宁波中港物流有限公司',
        logo: '中港',
        type: '港口危货',
        district: '北仑区',
        warningType: '红码预警',
        warningId: 'YJ20261112',
        triggerTime: '2026-10-31 14:30',
        desc: '经营过程中被赋红码，已持续 18天',
        highlight: '18天',
        tag: '紧急',
        time: '11-01 16:28',
        expiredDays: 18,
        certificate: '港口经营许可证',
        authority: '市港航管理服务中心',
        certificateNo: '浙港经甬字330206021',
        expireDate: '2026-11-10',
        businessType: '港口危险货物作业'
    },
    {
        ...baseRow,
        name: '宁波恒通货运代理有限公司',
        logo: '恒通',
        district: '鄞州区',
        warningType: '红码预警',
        warningId: 'YJ20261113',
        triggerTime: '2026-10-30 11:20',
        desc: '经营过程中被赋红码，已持续 8天',
        highlight: '8天',
        tag: '紧急',
        time: '11-01 14:05',
        expiredDays: 8,
        certificate: '道路运输经营许可证',
        authority: '鄞州区道路运输管理所',
        certificateNo: '浙交运甬字330212079',
        expireDate: '2026-11-20',
        businessType: '货运代理'
    }
]

export const penaltyRows = [
    {
        ...baseRow,
        name: '宁波甬达交通工程有限公司',
        logo: '甬达',
        type: '交建',
        district: '鄞州区',
        warningType: '处罚次数',
        warningId: 'YJ20261128',
        triggerTime: '2026-11-02 16:15',
        desc: '经营过程中累计受到行政处罚 7 次',
        highlight: '7 次',
        tag: '紧急',
        time: '11-02 16:15',
        penaltyMonthCount: 9,
        penaltyCount: 7,
        penaltyThreshold: 3,
        penaltyRecords: [
            penaltyRecord('2026-10-28', '擅自改装已取得营运证的车辆', '0.2'),
            penaltyRecord('2026-10-22', '超限运输', '0.3'),
            penaltyRecord('2026-10-22', '超限运输', '0.3')
        ]
    },
    {
        ...baseRow,
        name: '宁波海顺物流有限公司',
        logo: '海顺',
        district: '北仑区',
        warningType: '处罚次数',
        warningId: 'YJ20261129',
        triggerTime: '2026-11-01 10:10',
        desc: '经营过程中累计受到行政处罚 5 次',
        highlight: '5 次',
        tag: '紧急',
        time: '11-01 14:30',
        penaltyMonthCount: 6,
        penaltyCount: 5,
        penaltyThreshold: 3,
        penaltyRecords: [
            penaltyRecord('2026-10-26', '超限运输', '0.5'),
            penaltyRecord('2026-10-18', '未按规定维护车辆', '0.2')
        ]
    },
    {
        ...baseRow,
        name: '宁波通达危险品运输有限公司',
        logo: '通达',
        type: '危货',
        district: '镇海区',
        warningType: '处罚次数',
        warningId: 'YJ20261130',
        triggerTime: '2026-10-31 15:40',
        desc: '经营过程中累计受到行政处罚 4 次',
        highlight: '4 次',
        tag: '紧急',
        time: '11-01 09:20',
        penaltyMonthCount: 5,
        penaltyCount: 4,
        penaltyThreshold: 3,
        penaltyRecords: [
            penaltyRecord('2026-10-20', '危险货物运输不规范', '1.0'),
            penaltyRecord('2026-10-12', '未按规定悬挂标识', '0.2')
        ]
    },
    {
        ...baseRow,
        name: '宁波安顺客运有限公司',
        logo: '安顺',
        type: '两客',
        district: '慈溪市',
        warningType: '处罚次数',
        warningId: 'YJ20261131',
        triggerTime: '2026-10-30 09:30',
        desc: '经营过程中累计受到行政处罚 3 次',
        highlight: '3 次',
        tag: '一般',
        time: '11-01 08:45',
        penaltyMonthCount: 3,
        penaltyCount: 3,
        penaltyThreshold: 3,
        penaltyRecords: [
            penaltyRecord('2026-10-16', '站外揽客', '0.1')
        ]
    }
]

export const riskRowsByTab = {
    0: riskRows,
    1: redCodeRows,
    2: penaltyRows
}
