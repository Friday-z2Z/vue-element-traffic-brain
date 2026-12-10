/**
 * 企业风险预警 · 枚举与文案配置（等级/类型/筛选维度）
 *
 * 三类预警口径（接口 warningType 枚举一致）：
 *   1. qualification 经营资质预警 —— 港口危货、危运、交建、维修驾培、两客及重载普货企业的
 *      经营资质时间周期判别预警（已过期 / 0–30 / 31–60 / 61–90 天）
 *   2. redCode 红码预警     —— 港口危货、危运企业经营过程中红码赋码情况的统计分析与预警
 *   3. penaltyFrequency 处罚次数预警 —— 核心业务场景中受到行政处罚每月超过三次的企业
 *
 * 预警明细数据全部来自接口（api/adapter.js toRiskRows），此处不再保留演示数据。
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
