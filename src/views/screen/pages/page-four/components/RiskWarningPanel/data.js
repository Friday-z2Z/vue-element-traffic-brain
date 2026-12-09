/**
 * 企业风险预警 · 数据（演示数据，后续接接口时保持字段结构即可）
 *
 * 三类预警口径：
 *   1. 经营资质预警 —— 港口危货、危运、交建、维修驾培、两客及重载普货企业的
 *      经营资质时间周期判别预警（已过期 / 0–30 / 31–60 / 61–90 天）
 *   2. 红码预警     —— 港口危货、危运企业经营过程中红码赋码情况的统计分析与预警
 *   3. 处罚次数预警 —— 核心业务场景中受到行政处罚每月超过三次的企业
 *
 * 单条预警字段：
 *   id / name / shortName / type / level / status / title / time / district / unit / deadline
 *   biz / bizName / bizFull / creditCode / records[]
 *   qual   : cert / certNo / org / validTo / days（正数=剩余天数，负数=已过期天数）
 *   red    : dwell / codeName / codeColor / codeRule
 *   punish : monthCount / threshold / penaltyRecords[]
 *   profile: 企业档案，缺省表示该条预警取自证照库、无企业档案（详情页按降级展示）
 */

/** 预警等级四档（接口枚举 urgent/high/medium/low） */
export const riskLevels = {
    urgent: { label: '紧急', color: '#ef5265' },
    high: { label: '高', color: '#f5a623' },
    medium: { label: '中', color: '#2b7cf3' },
    low: { label: '低', color: '#5b8ff9' }
}

/** 六类重点企业（经营资质、红码预警的筛选维度） */
export const riskBizTypes = [
    { key: 'phaz', label: '港口危货', full: '港口危险货物经营' },
    { key: 'haz', label: '危运', full: '道路危险货物运输' },
    { key: 'build', label: '交建', full: '交通工程建设' },
    { key: 'repair', label: '维修驾培', full: '机动车维修与驾驶培训' },
    { key: 'passenger', label: '两客', full: '班线客运与包车客运' },
    { key: 'heavy', label: '重载普货', full: '重型载货汽车运输' }
]

const BIZ_ALL = [{ key: 'all', label: '全部' }].concat(
    riskBizTypes.map(item => ({ key: item.key, label: item.label }))
)

/** 三类预警：标签、配色、筛选维度、处置建议、判别规则 */
export const riskTypes = [
    {
        key: 'qual',
        label: '经营资质',
        name: '经营资质预警',
        color: '#f5a623',
        desc: '对港口危货、危运、交建、维修驾培、两客及重载普货企业的经营资质，按剩余有效时间判别预警。',
        filterLabel: '按企业类型筛选',
        filters: BIZ_ALL,
        suggestions: [
            '到期前 30 天完成证照延续或换发，逾期不得继续从事相应经营活动',
            '同步核验车辆、船舶等运输工具的营运证件有效性',
            '由属地执法单位 10 个工作日内完成现场核查并反馈',
            '证照已过期的，暂停相关线路（业务）经营并启动换证',
            '拒不整改的，依法吊销相应经营许可并纳入重点监管名单'
        ],
        rule: '判别规则：以证照“有效期至”与基准日的剩余天数分档 —— 已过期 / 0–30 天 / 31–60 天 / 61–90 天，分别对应紧急、紧急、高、中。'
    },
    {
        key: 'red',
        label: '红码',
        name: '红码预警',
        color: '#ef5265',
        desc: '对港口危货企业、危运企业等经营过程中发生的红码赋码情况进行统计分析及预警。',
        filterLabel: '按企业类型筛选',
        filters: [{ key: 'all', label: '全部' }, { key: 'phaz', label: '港口危货' }, { key: 'haz', label: '危运' }],
        suggestions: [
            '立即核查红码赋码原因，责令停业整改直至完成转码',
            '同步检查车辆动态监控在线率、隐患排查治理台账',
            '整改完成后由港航、运管执法单位复核转码，24 小时内响应',
            '红码滞留超过 15 天的，提级督办并约谈企业主要负责人'
        ],
        rule: '判别规则：以港口危货、危运企业经营过程中被赋红码且未转码的持续天数统计，停留越久等级越高。'
    },
    {
        key: 'punish',
        label: '处罚次数',
        name: '处罚次数预警',
        color: '#a855f7',
        desc: '根据核心业务场景中的数据统计分析，对受到行政处罚每月超过三次的企业进行预警。',
        filterLabel: '',
        filters: null,
        suggestions: [
            '调取核心业务场景处罚记录，核实是否存在同一违法行为重复处罚',
            '督促企业落实安全生产主体责任，纳入本年度重点监管名单',
            '每月 5 日前汇总上月处罚数据，累计超 3 次自动触发预警',
            '两次预警仍未整改的，启动联合惩戒并同步信用扣分'
        ],
        rule: '判别规则：对核心业务场景中受到行政处罚每月累计超过三次的企业预警。'
    }
]

export const riskTypeMap = riskTypes.reduce((map, item) => {
    map[item.key] = item
    return map
}, {})

/** 处置闭环四步 */
export const riskSteps = ['预警触发', '核查派单', '执法反馈', '办结归档']

/** 处置状态 → 闭环进度 */
export const riskStatusStep = {
    '待核查': 0,
    '已派单': 1,
    '已办结': 3
}

const penalty = (date, desc, amount) => ({ date, desc, amount })

const profileOf = (legal, year, capital, staff, addr, risk, codeColor, status) => ({
    legal,
    year,
    capital,
    staff,
    addr,
    risk,
    codeColor,
    status
})

/** 预警明细（三类混排，按等级与时间排序展示） */
export const riskRows = [
    /* ---------------- 经营资质预警 ---------------- */
    {
        id: 'YJ20261100',
        name: '宁波梅山恒达长途客运有限公司',
        shortName: '梅山',
        type: 'qual',
        level: 'urgent',
        status: '待核查',
        title: '道路旅客运输经营许可证已于 129 天前到期',
        time: '11-02 11:07',
        district: '海曙区',
        unit: '市道路运输管理服务中心',
        deadline: '立即整改',
        biz: 'passenger',
        bizName: '两客',
        bizFull: '班线客运与包车客运',
        creditCode: '91330200MA2A1000000',
        cert: '道路旅客运输经营许可证',
        certNo: '浙交运管甬字 330227087',
        org: '市道路运输管理服务中心',
        validTo: '2026-06-26',
        days: -129,
        records: [
            { id: 'YJ20261100', title: '道路旅客运输经营许可证已于 129 天前到期', status: '待核查', time: '11-02 11:07' },
            { id: 'YJ20261072', title: '道路旅客运输经营许可证 30 天内到期提醒', status: '已办结', time: '10-18 09:24' }
        ]
    },
    {
        id: 'YJ20261101',
        name: '宁波象山海正大车维修有限公司',
        shortName: '海正',
        type: 'qual',
        level: 'urgent',
        status: '已派单',
        title: '机动车维修经营备案已于 11 天前到期',
        time: '11-02 10:57',
        district: '象山县',
        unit: '象山县道路运输管理所',
        deadline: '立即整改',
        biz: 'repair',
        bizName: '维修驾培',
        bizFull: '机动车维修与驾驶培训',
        creditCode: '91330200MA2A1000183',
        cert: '机动车维修经营备案',
        certNo: '甬维备 2022-3302',
        org: '象山县道路运输管理所',
        validTo: '2026-10-22',
        days: -11
    },
    {
        id: 'YJ20261102',
        name: '宁波拓宝兴业仓储有限公司',
        shortName: '拓宝',
        type: 'qual',
        level: 'urgent',
        status: '已办结',
        title: '港口经营许可证已于 83 天前到期',
        time: '11-01 14:14',
        district: '北仑区',
        unit: '市港航管理中心',
        deadline: '立即整改',
        biz: 'phaz',
        bizName: '港口危货',
        bizFull: '港口危险货物经营',
        creditCode: '91330200MA2A1000366',
        cert: '港口经营许可证',
        certNo: '甬港经字〔2023〕第 218 号',
        org: '市港航管理中心',
        validTo: '2026-07-10',
        days: -83
    },
    {
        id: 'YJ20261103',
        name: '宁波海城威危险品物流集团有限公司',
        shortName: '海城',
        type: 'qual',
        level: 'urgent',
        status: '待核查',
        title: '道路运输经营许可证已于 81 天前到期',
        time: '11-01 10:21',
        district: '镇海区',
        unit: '市道路运输管理服务中心',
        deadline: '立即整改',
        biz: 'haz',
        bizName: '危运',
        bizFull: '道路危险货物运输',
        creditCode: '91330200MA2A1000549',
        cert: '道路运输经营许可证',
        certNo: '浙交运管甬字 330211026',
        org: '市道路运输管理服务中心',
        validTo: '2026-07-12',
        days: -81
    },
    {
        id: 'YJ20261104',
        name: '宁波交联众驾驶员培训有限公司',
        shortName: '交联',
        type: 'qual',
        level: 'urgent',
        status: '待核查',
        title: '机动车驾驶员培训备案将于 18 天后到期',
        time: '11-01 09:28',
        district: '鄞州区',
        unit: '鄞州区道路运输管理所',
        deadline: '5 个工作日',
        biz: 'repair',
        bizName: '维修驾培',
        bizFull: '机动车维修与驾驶培训',
        creditCode: '91330200MA2A1000722',
        cert: '机动车驾驶员培训备案',
        certNo: '甬驾培 2021-330212044',
        org: '鄞州区道路运输管理所',
        validTo: '2026-11-27',
        days: 18
    },
    {
        id: 'YJ20261105',
        name: '宁波甬正大交通建设有限公司',
        shortName: '甬正',
        type: 'qual',
        level: 'high',
        status: '已派单',
        title: '建筑业企业资质证书将于 46 天后到期',
        time: '11-02 12:35',
        district: '奉化区',
        unit: '市交通运输局建设管理处',
        deadline: '5 个工作日',
        biz: 'build',
        bizName: '交建',
        bizFull: '交通工程建设',
        creditCode: '91330200MA2A1000905',
        cert: '建筑业企业资质证书',
        certNo: 'D3330213064',
        org: '市交通运输局建设管理处',
        validTo: '2026-12-25',
        days: 46
    },
    {
        id: 'YJ20261106',
        name: '宁波宁通泰路桥工程股份有限公司',
        shortName: '宁通',
        type: 'qual',
        level: 'high',
        status: '待核查',
        title: '建筑业企业资质证书将于 59 天后到期',
        time: '11-02 18:49',
        district: '余姚市',
        unit: '余姚市住房和城乡建设局',
        deadline: '5 个工作日',
        biz: 'build',
        bizName: '交建',
        bizFull: '交通工程建设',
        creditCode: '91330200MA2A1001088',
        cert: '建筑业企业资质证书',
        certNo: 'D3330281066',
        org: '余姚市住房和城乡建设局',
        validTo: '2027-01-07',
        days: 59
    },
    {
        id: 'YJ20261107',
        name: '宁波金城甬安危险品物流有限公司',
        shortName: '金城',
        type: 'qual',
        level: 'medium',
        status: '已办结',
        title: '道路运输经营许可证将于 81 天后到期',
        time: '11-01 16:28',
        district: '慈溪市',
        unit: '市道路运输管理服务中心',
        deadline: '5 个工作日',
        biz: 'haz',
        bizName: '危运',
        bizFull: '道路危险货物运输',
        creditCode: '91330200MA2A1001261',
        cert: '道路运输经营许可证',
        certNo: '浙交运管甬字 330281031',
        org: '市道路运输管理服务中心',
        validTo: '2027-01-29',
        days: 81
    },
    {
        id: 'YJ20261108',
        name: '宁波海通达运输有限公司',
        shortName: '海通',
        type: 'qual',
        level: 'medium',
        status: '待核查',
        title: '道路运输经营许可证将于 88 天后到期',
        time: '11-01 15:42',
        district: '江北区',
        unit: '江北区道路运输管理所',
        deadline: '5 个工作日',
        biz: 'heavy',
        bizName: '重载普货',
        bizFull: '重型载货汽车运输',
        creditCode: '91330200MA2A1001444',
        cert: '道路运输经营许可证',
        certNo: '浙交运管甬字 330205072',
        org: '江北区道路运输管理所',
        validTo: '2027-02-05',
        days: 88
    },
    {
        id: 'YJ20261109',
        name: '宁波四明港盛长途客运股份有限公司',
        shortName: '四明',
        type: 'qual',
        level: 'medium',
        status: '已派单',
        title: '道路旅客运输经营许可证将于 65 天后到期',
        time: '11-02 08:33',
        district: '鄞州区',
        unit: '市道路运输管理服务中心',
        deadline: '5 个工作日',
        biz: 'passenger',
        bizName: '两客',
        bizFull: '班线客运与包车客运',
        creditCode: '91330200MA2A1001627',
        cert: '道路旅客运输经营许可证',
        certNo: '浙交运管甬字 330212019',
        org: '市道路运输管理服务中心',
        validTo: '2027-01-13',
        days: 65
    },

    /* ---------------- 红码预警 ---------------- */
    {
        id: 'YJ20261116',
        name: '宁波三江供应链管理有限公司',
        shortName: '三江',
        type: 'red',
        level: 'urgent',
        status: '待核查',
        title: '经营过程中被赋红码，已持续 45 天',
        time: '11-02 11:07',
        district: '北仑区',
        unit: '港航执法大队',
        deadline: '5 个工作日',
        biz: 'haz',
        bizName: '危运',
        bizFull: '道路危险货物运输',
        creditCode: '91330200MA2A1001800',
        dwell: 45,
        codeName: '危运企业码',
        codeColor: '红码',
        codeRule: '依据车辆动态监控、违法违章、事故情况综合评定',
        profile: profileOf('王康平', 2011, 5000, 268, '宁波市北仑区港口大道 188 号', 92, '红码', '停业整顿'),
        records: [
            { id: 'YJ20261116', title: '经营过程中被赋红码，已持续 45 天', status: '待核查', time: '11-02 11:07' },
            { id: 'YJ20261088', title: '车辆动态监控在线率连续 3 日低于 90%', status: '已派单', time: '10-21 15:02' }
        ]
    },
    {
        id: 'YJ20261111',
        name: '宁波海达危险品运输有限公司',
        shortName: '海达',
        type: 'red',
        level: 'urgent',
        status: '已派单',
        title: '经营过程中被赋红码，已持续 32 天',
        time: '11-02 10:42',
        district: '镇海区',
        unit: '道路运输执法大队',
        deadline: '5 个工作日',
        biz: 'haz',
        bizName: '危运',
        bizFull: '道路危险货物运输',
        creditCode: '91330200MA2A1001983',
        dwell: 32,
        codeName: '危运企业码',
        codeColor: '红码',
        codeRule: '依据车辆动态监控、违法违章、事故情况综合评定',
        profile: profileOf('李国栋', 2008, 2000, 156, '宁波市镇海区滨海大道 66 号', 86, '红码', '停业整顿')
    },
    {
        id: 'YJ20261112',
        name: '宁波中港物流有限公司',
        shortName: '中港',
        type: 'red',
        level: 'urgent',
        status: '待核查',
        title: '经营过程中被赋红码，已持续 18 天',
        time: '11-01 16:28',
        district: '北仑区',
        unit: '港航执法大队',
        deadline: '5 个工作日',
        biz: 'phaz',
        bizName: '港口危货',
        bizFull: '港口危险货物经营',
        creditCode: '91330200MA2A1002166',
        dwell: 18,
        codeName: '港口安全码',
        codeColor: '红码',
        codeRule: '依据危货资质、重大危险源、隐患排查治理等指标综合评定',
        profile: profileOf('周建平', 2015, 8000, 342, '宁波市北仑区长江路 999 号', 78, '红码', '停业整顿')
    },
    {
        id: 'YJ20261113',
        name: '宁波甬安石化码头有限公司',
        shortName: '甬安',
        type: 'red',
        level: 'urgent',
        status: '待核查',
        title: '经营过程中被赋红码，已持续 26 天',
        time: '11-01 14:05',
        district: '镇海区',
        unit: '港航执法大队',
        deadline: '5 个工作日',
        biz: 'phaz',
        bizName: '港口危货',
        bizFull: '港口危险货物经营',
        creditCode: '91330200MA2A1002349',
        dwell: 26,
        codeName: '港口安全码',
        codeColor: '红码',
        codeRule: '依据危货资质、重大危险源、隐患排查治理等指标综合评定',
        profile: profileOf('陈志强', 2006, 12000, 486, '宁波市镇海区甬江大道 12 号', 88, '红码', '停业整顿')
    },
    {
        id: 'YJ20261114',
        name: '宁波北仑海天港务有限公司',
        shortName: '海天',
        type: 'red',
        level: 'urgent',
        status: '已派单',
        title: '经营过程中被赋红码，已持续 61 天',
        time: '10-31 09:36',
        district: '北仑区',
        unit: '港航执法大队',
        deadline: '5 个工作日',
        biz: 'phaz',
        bizName: '港口危货',
        bizFull: '港口危险货物经营',
        creditCode: '91330200MA2A1002522',
        dwell: 61,
        codeName: '港口安全码',
        codeColor: '红码',
        codeRule: '依据危货资质、重大危险源、隐患排查治理等指标综合评定',
        profile: profileOf('张伟民', 2003, 20000, 620, '宁波市北仑区环城北路 3 号', 94, '红码', '停业整顿')
    },
    {
        id: 'YJ20261115',
        name: '宁波恒通货运代理有限公司',
        shortName: '恒通',
        type: 'red',
        level: 'high',
        status: '已办结',
        title: '经营过程中被赋红码，已持续 8 天',
        time: '11-01 09:12',
        district: '鄞州区',
        unit: '道路运输执法大队',
        deadline: '5 个工作日',
        biz: 'haz',
        bizName: '危运',
        bizFull: '道路危险货物运输',
        creditCode: '91330200MA2A1002705',
        dwell: 8,
        codeName: '危运企业码',
        codeColor: '红码',
        codeRule: '依据车辆动态监控、违法违章、事故情况综合评定',
        profile: profileOf('胡海波', 2014, 800, 96, '宁波市鄞州区兴宁路 268 号', 62, '黄码', '正常经营')
    },

    /* ---------------- 处罚次数预警 ---------------- */
    {
        id: 'YJ20261128',
        name: '宁波甬达交通工程有限公司',
        shortName: '甬达',
        type: 'punish',
        level: 'high',
        status: '待核查',
        title: '本月累计受到行政处罚 9 次',
        time: '11-02 16:15',
        district: '鄞州区',
        unit: '市交通运输综合行政执法队',
        deadline: '5 个工作日',
        biz: 'build',
        bizName: '交建',
        bizFull: '交通工程建设',
        creditCode: '91330200MA2A1002888',
        monthCount: 9,
        threshold: 3,
        penaltyRecords: [
            penalty('2026-10-28', '擅自改装已取得营运证的车辆', '0.2'),
            penalty('2026-10-22', '超限运输', '0.3'),
            penalty('2026-10-16', '未按规定进行车辆动态监控', '0.5')
        ],
        profile: profileOf('王甬达', 2009, 3000, 214, '宁波市鄞州区四明中路 88 号', 74, '黄码', '正常经营'),
        records: [
            { id: 'YJ20261128', title: '本月累计受到行政处罚 9 次', status: '待核查', time: '11-02 16:15' },
            { id: 'YJ20261055', title: '上月累计受到行政处罚 4 次', status: '已办结', time: '10-08 10:26' }
        ]
    },
    {
        id: 'YJ20261129',
        name: '宁波海顺物流有限公司',
        shortName: '海顺',
        type: 'punish',
        level: 'high',
        status: '已派单',
        title: '本月累计受到行政处罚 7 次',
        time: '11-01 14:30',
        district: '北仑区',
        unit: '市交通运输综合行政执法队',
        deadline: '5 个工作日',
        biz: 'heavy',
        bizName: '重载普货',
        bizFull: '重型载货汽车运输',
        creditCode: '91330200MA2A1003071',
        monthCount: 7,
        threshold: 3,
        penaltyRecords: [
            penalty('2026-10-26', '超限运输', '0.5'),
            penalty('2026-10-18', '未按规定维护保养车辆', '0.2')
        ],
        profile: profileOf('林海顺', 2016, 1000, 132, '宁波市北仑区港口大道 77 号', 68, '黄码', '正常经营')
    },
    {
        id: 'YJ20261130',
        name: '宁波通达危险品运输有限公司',
        shortName: '通达',
        type: 'punish',
        level: 'high',
        status: '待核查',
        title: '本月累计受到行政处罚 6 次',
        time: '11-01 09:20',
        district: '镇海区',
        unit: '市交通运输综合行政执法队',
        deadline: '5 个工作日',
        biz: 'haz',
        bizName: '危运',
        bizFull: '道路危险货物运输',
        creditCode: '91330200MA2A1003254',
        monthCount: 6,
        threshold: 3,
        penaltyRecords: [
            penalty('2026-10-24', '危险货物运输不规范', '1.0'),
            penalty('2026-10-12', '未按规定悬挂标识', '0.2'),
            penalty('2026-10-06', '从业人员未取得从业资格证', '0.8')
        ],
        profile: profileOf('徐通达', 2012, 2000, 178, '宁波市镇海区解放南路 45 号', 79, '黄码', '正常经营')
    },
    {
        id: 'YJ20261131',
        name: '宁波安顺客运有限公司',
        shortName: '安顺',
        type: 'punish',
        level: 'high',
        status: '已办结',
        title: '本月累计受到行政处罚 5 次',
        time: '11-01 08:45',
        district: '慈溪市',
        unit: '市交通运输综合行政执法队',
        deadline: '5 个工作日',
        biz: 'passenger',
        bizName: '两客',
        bizFull: '班线客运与包车客运',
        creditCode: '91330200MA2A1003437',
        monthCount: 5,
        threshold: 3,
        penaltyRecords: [
            penalty('2026-10-20', '站外揽客', '0.1'),
            penalty('2026-10-09', '未按规定线路行驶', '0.3')
        ],
        profile: profileOf('方安顺', 2007, 1500, 246, '宁波市慈溪市新城大道 210 号', 66, '绿码', '正常经营')
    },
    {
        id: 'YJ20261132',
        name: '宁波明州港务有限公司',
        shortName: '明州',
        type: 'punish',
        level: 'medium',
        status: '待核查',
        title: '本月累计受到行政处罚 4 次',
        time: '10-31 17:02',
        district: '北仑区',
        unit: '市交通运输综合行政执法队',
        deadline: '5 个工作日',
        biz: 'phaz',
        bizName: '港口危货',
        bizFull: '港口危险货物经营',
        creditCode: '91330200MA2A1003620',
        monthCount: 4,
        threshold: 3,
        penaltyRecords: [
            penalty('2026-10-23', '危货堆场超量存放', '1.0'),
            penalty('2026-10-11', '应急演练记录缺失', '0.3')
        ],
        profile: profileOf('袁明州', 2010, 6000, 318, '宁波市北仑区长江路 55 号', 58, '黄码', '正常经营')
    },
    {
        id: 'YJ20261133',
        name: '宁波甬兴机动车服务有限公司',
        shortName: '甬兴',
        type: 'punish',
        level: 'medium',
        status: '已派单',
        title: '本月累计受到行政处罚 3 次',
        time: '10-30 11:18',
        district: '海曙区',
        unit: '市交通运输综合行政执法队',
        deadline: '5 个工作日',
        biz: 'repair',
        bizName: '维修驾培',
        bizFull: '机动车维修与驾驶培训',
        creditCode: '91330200MA2A1003803',
        monthCount: 3,
        threshold: 3,
        penaltyRecords: [penalty('2026-10-15', '未按规定备案维修经营项目', '0.2')],
        profile: profileOf('应甬兴', 2018, 500, 68, '宁波市海曙区解放南路 118 号', 48, '绿码', '正常经营')
    }
]

/** 预警总览（近 7 日） */
export const riskOverview = {
    period: '近7日',
    pending: 73,
    total: 139,
    enterprises: 137,
    urgent: 65
}

export const riskRowsByType = (type) => riskRows.filter(row => row.type === type)

export const riskRowsOfType = (type, biz) =>
    riskRows.filter(row => row.type === type && (!biz || biz === 'all' || row.biz === biz))
