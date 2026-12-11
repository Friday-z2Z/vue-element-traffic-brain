export const drillDimensions = [
    { value: 'staff', label: '从业人员' },
    { value: 'vehicle', label: '备案车辆' },
    { value: 'company', label: '营运公司' },
    { value: 'line', label: '线路数' }
]

export const drillModes = [
    { key: 'metro', name: '轨道交通' },
    { key: 'bus', name: '公交车' },
    { key: 'taxi', name: '巡游出租车' },
    { key: 'net', name: '网约出租车' },
    { key: 'bike', name: '互联网租赁自行车' },
    { key: 'ebike', name: '互联网租赁电动车' },
    { key: 'pbike', name: '公共自行车' },
    { key: 'lkb', name: '两客班车' },
    { key: 'lkp', name: '两客包车' },
    { key: 'ship', name: '客运船舶' }
]

const MODE_ALIAS = {
    轨道交通: 'metro',
    城市公交: 'bus',
    公交车: 'bus',
    巡游出租车: 'taxi',
    网约出租车: 'net',
    互联网租赁自行车: 'bike',
    '互联网租赁自行车(电动车)': 'bike',
    互联网租赁电动车: 'ebike',
    电单车: 'ebike',
    公共自行车: 'pbike',
    单车: 'bike',
    两客车: 'lkb',
    班车: 'lkb',
    两客包车: 'lkp',
    包车: 'lkp',
    客运船舶: 'ship',
    客船: 'ship'
}

const CERT = {
    staff: {
        bus: ['城市公共汽车准驾证/从业资格证'],
        metro: ['列车驾驶员证（城市轨道驾驶资质）'],
        taxi: ['出租汽车驾驶员从业资格证'],
        net: ['网络预约出租汽车驾驶员证'],
        lkb: ['道路运输从业资格证（客运驾驶员）'],
        lkp: ['道路运输从业资格证（客运驾驶员）'],
        ship: ['内河船舶船员适任证书（值航/轮机）']
    },
    vehicle: {
        bus: ['城市公共汽车营运证'],
        taxi: ['巡游出租汽车道路运输证'],
        net: ['网络预约出租汽车运输证'],
        lkb: ['道路运输证（客运）'],
        lkp: ['道路运输证（客运）'],
        ship: ['船舶营业运输证']
    },
    company: {
        bus: ['公交线路经营权/特许经营协议'],
        metro: ['轨道交通特许经营协议'],
        taxi: ['巡游出租汽车经营许可'],
        net: ['网络预约出租汽车经营许可证'],
        lkb: ['道路运输经营许可证（客运）'],
        lkp: ['道路运输经营许可证（客运，含包车）'],
        bike: ['运营服务协议/备案'],
        ebike: ['运营服务协议/备案'],
        pbike: ['政府购买服务合同/特许经营协议'],
        ship: ['国内水路运输经营许可证']
    },
    line: {
        bus: ['线路经营权批文'],
        metro: ['线路特许经营批文'],
        lkb: ['班线经营许可证明＋班车客运标志牌'],
        lkp: ['包车客运标志牌'],
        ship: ['航线/班轮备案']
    }
}

const RULE = {
    '城市公共汽车准驾证/从业资格证': ['6年（每2年岗位培训考核1次）', '超6个月未换证注销'],
    '城市公共汽车营运证': ['4~8年＋年度复核', '超3个月未复核可注销'],
    '道路运输从业资格证（客运驾驶员）': ['6年', '到期前30日换证；超180天未换注销'],
    '道路运输证（客运）': ['年审：不满5年1年，满5年半年', '超180天未年审注销'],
    '出租汽车驾驶员从业资格证': ['资格证长期/6年，注册有效期3年', '注册到期前30日申请延续'],
    '巡游出租汽车道路运输证': ['年审：不满5年1年、满5年半年', '年审超180天未审注销']
}

const NAMES = ['张伟', '李强', '王芳', '陈杰', '刘敏', '周涛', '吴磊', '郑楠', '孙鹏', '徐静']
const COMPANIES = ['宁波公运', '海曙公交', '鄞州客运', '北仑港通', '慈溪汽运', '余姚运输']
const DISTRICTS = ['海曙区', '鄞州区', '江北区', '北仑区', '镇海区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']
const HEADS = {
    staff: ['姓名', '所属企业', '业态', '证照', '有效期至', '状态'],
    vehicle: ['车牌号', '所属企业', '业态', '车辆类型', '证照', '有效期至', '状态'],
    company: ['企业名称', '所在区县', '业态', '经营范围', '证照', '许可有效期至', '状态'],
    line: ['线路名称', '所属企业', '业态', '证照', '起讫点', '日发班次', '状态']
}
const KIND_LABEL = { za: '资质正常', lq: '资质过期', xz: '新增' }

export function modeKeyByName(name) {
    return MODE_ALIAS[name] || ''
}

export function kindLabel(kind) {
    return KIND_LABEL[kind] || '资质正常'
}

function certOf(dimension, modeKey) {
    const group = CERT[dimension] || {}
    return group[modeKey] ? group[modeKey].slice() : []
}

export function certChoices(dimension, modeKey) {
    if (modeKey && modeKey !== 'all') return certOf(dimension, modeKey)
    const seen = {}
    const list = []
    drillModes.forEach(mode => {
        certOf(dimension, mode.key).forEach(item => {
            if (!seen[item]) {
                seen[item] = true
                list.push(item)
            }
        })
    })
    return list
}

export function drillHead(dimension) {
    return HEADS[dimension] || HEADS.staff
}

export function drillRows(dimension, modeKey) {
    const modes = drillModes.filter(item => !modeKey || modeKey === 'all' || item.key === modeKey)
    const source = modes.length ? modes : drillModes
    const limit = dimension === 'company' ? 16 : (dimension === 'line' ? 16 : 32)
    return Array.from({ length: limit }, (_, index) => {
        const mode = source[index % source.length]
        const company = `${COMPANIES[index % COMPANIES.length]}${mode.key === 'ship' ? '海运' : '客运'}有限公司`
        const certs = certOf(dimension, mode.key)
        const cert = certs.length ? certs[index % certs.length] : '无（仅备案）'
        const status = index % 7 === 0 ? '逾期' : '正常'
        const district = DISTRICTS[index % DISTRICTS.length]
        if (dimension === 'vehicle') {
            return {
                name: `浙B${mode.key === 'metro' ? 'D' : 'K'}${1024 + index * 17}`,
                company,
                mode: mode.name,
                modeKey: mode.key,
                vehicleType: mode.key === 'ship' ? '客运船舶' : '大型客车',
                cert,
                expire: '2026-11-30',
                status,
                district
            }
        }
        if (dimension === 'company') {
            return {
                name: company,
                company,
                mode: mode.name,
                modeKey: mode.key,
                district,
                scope: '道路旅客运输',
                cert,
                expire: '2027-06-30',
                status
            }
        }
        if (dimension === 'line') {
            return {
                name: `${mode.name}K${101 + index}路`,
                company,
                mode: mode.name,
                modeKey: mode.key,
                cert,
                origin: `${district}—${DISTRICTS[(index + 3) % DISTRICTS.length]}`,
                frequency: `${2 + (index % 8)} 班/日`,
                status,
                district
            }
        }
        return {
            name: NAMES[index % NAMES.length],
            company,
            mode: mode.name,
            modeKey: mode.key,
            cert,
            expire: '2026-12-31',
            status,
            district
        }
    })
}

export function drillCells(dimension, row) {
    if (dimension === 'vehicle') return [row.name, row.company, row.mode, row.vehicleType, row.cert, row.expire, row.status]
    if (dimension === 'company') return [row.name, row.district, row.mode, row.scope, row.cert, row.expire, row.status]
    if (dimension === 'line') return [row.name, row.company, row.mode, row.cert, row.origin, row.frequency, row.status]
    return [row.name, row.company, row.mode, row.cert, row.expire, row.status]
}

function amountText(value, unit) {
    if (value === null || value === undefined || value === '') return '-'
    return `${value} ${unit}`
}

export function drillDetail(dimension, row) {
    const fallback = RULE[row.cert] || ['-', '-']
    const rule = [row.validityRule || fallback[0], row.overdueRule || fallback[1]]
    if (dimension === 'vehicle') {
        return [
            ['车牌号', row.name], ['业户名称', row.company], ['业态', row.mode], ['车辆类型', row.vehicleType],
            ['持有证照', row.cert], ['证照有效期', row.expire], ['有效期/审验', rule[0]], ['逾期规则', rule[1]],
            ['状态', row.status], ['核定载客', amountText(row.approvedCapacity, '人')]
        ]
    }
    if (dimension === 'company') {
        return [
            ['企业名称', row.name], ['所在区县', row.district], ['业态', row.mode], ['经营范围', row.scope],
            ['持有证照', row.cert], ['许可有效期至', row.expire], ['有效期/审验', rule[0]], ['逾期规则', rule[1]],
            ['状态', row.status], ['营运车辆', amountText(row.vehicleCount, '辆')]
        ]
    }
    if (dimension === 'line') {
        return [
            ['线路名称', row.name], ['所属企业', row.company], ['业态', row.mode], ['持有证照', row.cert],
            ['起讫点', row.origin], ['日发班次', row.frequency], ['有效期/审验', rule[0]], ['逾期规则', rule[1]],
            ['状态', row.status], ['线路里程', amountText(row.mileage, '公里')]
        ]
    }
    return [
        ['姓名', row.name], ['所属企业', row.company], ['业态', row.mode], ['持有证照', row.cert],
        ['证照有效期', row.expire], ['有效期/审验', rule[0]], ['逾期规则', rule[1]],
        ['从业状态', row.status], ['档案编号', row.archiveNo || '-']
    ]
}
