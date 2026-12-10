/**
 * 企业智服接口 · 枚举映射
 *
 * 接口枚举（文档） → 页面枚举（原型）
 *   warningType : qualification | redCode | penaltyFrequency → qual | red | punish
 *   level       : urgent | high | medium | low            → 紧急 / 高 / 中 / 低
 *   status      : pending | dispatched | processing | closed → 待核查 / 已派单 / 处理中 / 已办结
 *   action      : verify | dispatch | feedback | close     → 核查 / 派单 / 反馈 / 办结
 *   codeColor   : red | yellow | blue | green              → 红码 / 黄码 / 蓝码 / 绿码
 */

/** 预警类型：接口值 → 页面 type key */
export const WARNING_TYPE_TO_KEY = {
    qualification: 'qual',
    redCode: 'red',
    penaltyFrequency: 'punish'
}

/** 页面 type key → 接口值（列表按类型筛选时回传） */
export const KEY_TO_WARNING_TYPE = {
    qual: 'qualification',
    red: 'redCode',
    punish: 'penaltyFrequency'
}

/** 预警等级：接口值即页面 key */
export const LEVEL_LABEL = {
    urgent: '紧急',
    high: '高',
    medium: '中',
    low: '低'
}

/** 处置状态：接口值 → 页面文案 */
export const STATUS_LABEL = {
    pending: '待核查',
    dispatched: '已派单',
    processing: '处理中',
    closed: '已办结'
}

/** 处置状态：页面文案 → 样式 key */
export const STATUS_STYLE_KEY = {
    待核查: 'pending',
    已派单: 'dispatched',
    处理中: 'processing',
    已办结: 'done'
}

/** 处置状态：页面文案 → 接口值（筛选回传） */
export const STATUS_TO_API = {
    待核查: 'pending',
    已派单: 'dispatched',
    处理中: 'processing',
    已办结: 'closed'
}

/** 处置动作 */
export const ACTION_LABEL = {
    verify: '核查',
    dispatch: '派单',
    feedback: '反馈',
    close: '办结'
}

/** 码色 */
export const CODE_COLOR_LABEL = {
    red: '红码',
    yellow: '黄码',
    blue: '蓝码',
    green: '绿码'
}

export const CODE_COLOR_HEX = {
    red: '#ef4c60',
    yellow: '#ff9a3d',
    blue: '#2b7cf3',
    green: '#16b886'
}

/**
 * 业务分类（businessType 是自由文本）→ 六类重点企业 key
 * 接口没给枚举，这里按关键词匹配，联调时按后端实际取值补充即可。
 */
const BIZ_RULES = [
    { key: 'phaz', label: '港口危货', full: '港口危险货物经营', words: ['港口'] },
    { key: 'haz', label: '危运', full: '道路危险货物运输', words: ['危险货物运输', '危运', '危险品'] },
    { key: 'build', label: '交建', full: '交通工程建设', words: ['工程建设', '建设', '施工'] },
    { key: 'repair', label: '维修驾培', full: '机动车维修与驾驶培训', words: ['维修', '驾培', '驾驶培训'] },
    { key: 'passenger', label: '两客', full: '班线客运与包车客运', words: ['客运', '班线', '包车', '旅客'] },
    { key: 'heavy', label: '重载普货', full: '重型载货汽车运输', words: ['普货', '重载', '载货', '货运'] }
]

/** 接口 businessType 英文枚举 → 六类 key（后端返回 construction / freight / passenger / repair 等） */
const BIZ_CODES = {
    construction: 'build',
    construct: 'build',
    build: 'build',
    engineering: 'build',
    freight: 'heavy',
    cargo: 'heavy',
    heavy: 'heavy',
    passenger: 'passenger',
    coach: 'passenger',
    bus: 'passenger',
    repair: 'repair',
    maintain: 'repair',
    maintenance: 'repair',
    port: 'phaz',
    phaz: 'phaz',
    haz: 'haz',
    hazard: 'haz',
    hazardous: 'haz',
    dangerous: 'haz',
    danger: 'haz'
}

/** 业务分类文本 → { key, label, full }，匹配不到返回 key: 'other' */
export function resolveBizType(businessType) {
    const text = String(businessType || '').trim()
    if (!text) return { key: 'other', label: '其他', full: '其他' }
    // 1) 先按英文枚举精确匹配（接口给的是 construction / freight / passenger / repair 这类 code）
    const byCode = BIZ_CODES[text.toLowerCase()]
    const codeHit = byCode && BIZ_RULES.find(rule => rule.key === byCode)
    if (codeHit) return codeHit
    // 2) 再按关键词模糊匹配（businessType 也可能是「道路危险货物运输」这类中文自由文本）
    const lower = text.toLowerCase()
    const hit = BIZ_RULES.find(rule =>
        rule.words.some(word => text.indexOf(word) > -1 || lower.indexOf(String(word).toLowerCase()) > -1)
    )
    return hit || { key: 'other', label: text, full: text }
}

/**
 * 业务分类文本 → 展示用中文短名（英文枚举翻成中文，未知值原样返回）。
 * 用于图例、清单、图表分类轴等所有直接把 businessType 打到屏幕上的地方。
 */
export function bizTypeLabel(text) {
    const raw = String(text || '')
    if (!raw) return raw
    const { key, label } = resolveBizType(raw)
    return key === 'other' ? raw : label
}

/**
 * 经营状态枚举（后端 operatingStatus 返回英文 code）→ 中文
 * 未命中的 code 原样返回，不吞数据。
 */
const STATUS_CODES = {
    normal: '正常',
    open: '营业',
    operating: '在营',
    existing: '存续',
    closed: '停业',
    suspended: '停业',
    stopped: '停业',
    cancelling: '注销中',
    canceling: '注销中',
    cancelled: '注销',
    canceled: '注销',
    logout: '注销',
    revoked: '吊销',
    moving: '迁出'
}

export function operatingStatusLabel(code) {
    const key = String(code || '').trim().toLowerCase()
    return STATUS_CODES[key] || String(code || '')
}

/**
 * 业务分类文本 → 展示用中文全称（如 construction → 交通工程建设），未知值原样返回。
 */
export function bizTypeFull(text) {
    const raw = String(text || '')
    if (!raw) return raw
    const { key, full } = resolveBizType(raw)
    return key === 'other' ? raw : full
}

/**
 * 行政区划名归一：去掉「宁波市」前缀与「区/市/县」后缀，
 * 便于和地图区县名（北仑 / 慈溪 …）对齐。
 */
export function normalizeDistrict(regionName) {
    return String(regionName || '')
        .replace(/^宁波市/, '')
        .replace(/[区市县]$/, '')
}

/**
 * 区县短名 → 完整行政名（区县排名表按原型展示「北仑区 / 慈溪市 / 宁海县」）。
 * 这是宁波行政区划的固定对应关系，不是业务数据。
 */
const DISTRICT_SUFFIX = {
    海曙: '区',
    江北: '区',
    北仑: '区',
    镇海: '区',
    鄞州: '区',
    奉化: '区',
    慈溪: '市',
    余姚: '市',
    宁海: '县',
    象山: '县'
}

export function fullDistrict(regionName) {
    const key = normalizeDistrict(regionName)
    if (!key) return ''
    return `${key}${DISTRICT_SUFFIX[key] || ''}`
}
