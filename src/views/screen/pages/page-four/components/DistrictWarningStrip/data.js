/**
 * 统计分析 · 区县预警数（条）与涉及企业（家）
 *
 * 口径：预警条数按「预警记录」计；涉及企业按「企业」去重计（同一企业多条预警只计 1 家）。
 * 十个区县合计 139 条 / 137 家，与预警总览、靶向处置清单保持一致。
 */
import { getDistrictRows } from '../DistrictDistributionPanel/data'

export const districtWarningRows = [
    { name: '慈溪', warnings: 20, enterprises: 19 },
    { name: '北仑', warnings: 17, enterprises: 17 },
    { name: '宁海', warnings: 16, enterprises: 16 },
    { name: '余姚', warnings: 15, enterprises: 15 },
    { name: '江北', warnings: 14, enterprises: 14 },
    { name: '象山', warnings: 14, enterprises: 13 },
    { name: '镇海', warnings: 14, enterprises: 14 },
    { name: '奉化', warnings: 11, enterprises: 11 },
    { name: '鄞州', warnings: 10, enterprises: 10 },
    { name: '海曙', warnings: 8, enterprises: 8 }
]

/** 按预警数降序，用于底部横条与地图标注 */
export const districtWarningRank = [...districtWarningRows].sort((a, b) => b.warnings - a.warnings)

export const warningTotal = districtWarningRows.reduce((sum, item) => sum + item.warnings, 0)

export const warningEnterpriseTotal = districtWarningRows.reduce((sum, item) => sum + item.enterprises, 0)

export const maxWarnings = Math.max(...districtWarningRows.map(item => item.warnings))

/** 区县名 → 预警条数（地图填色与标注用，key 已去掉「区/市/县」后缀） */
export const warningByDistrict = districtWarningRows.reduce((map, item) => {
    map[item.name] = item.warnings
    return map
}, {})

/** 区县名 → 涉及企业数 */
export const enterpriseByDistrict = districtWarningRows.reduce((map, item) => {
    map[item.name] = item.enterprises
    return map
}, {})

/** 统一去掉「区/市/县」后缀，便于区县名互相对齐 */
export const shortDistrict = name => String(name || '').replace(/[区市县]$/, '')

/**
 * 地图区县面悬浮提示：企业数 / 产业企业 / 预警数
 *
 * 企业数取「企业数据统揽 · 区县企业分布」的公路口径，保证两个模块数字一致；
 * 产业企业为演示值（原型口径，等接口替换）。
 */
const roadEnterpriseByDistrict = getDistrictRows('road').reduce((map, item) => {
    map[shortDistrict(item.name)] = item.value
    return map
}, {})

const industryEnterpriseByDistrict = {
    北仑: 812, 鄞州: 745, 镇海: 341, 慈溪: 528, 余姚: 492,
    海曙: 385, 奉化: 268, 江北: 233, 宁海: 231, 象山: 181
}

/** 取某区县的悬浮提示口径（区县名可带「区/市/县」后缀） */
export function districtTipOf(district) {
    const key = shortDistrict(district)
    return {
        district: key,
        enterprises: roadEnterpriseByDistrict[key] || 0,
        industry: industryEnterpriseByDistrict[key] || 0,
        warnings: warningByDistrict[key] || 0
    }
}

/** 按区县取统计口径，未选（全市）时返回总量 */
export function districtStatOf(district) {
    const key = shortDistrict(district)
    if (!key) {
        return { district: '全市', warnings: warningTotal, enterprises: warningEnterpriseTotal }
    }
    return {
        district: key,
        warnings: warningByDistrict[key] || 0,
        enterprises: enterpriseByDistrict[key] || 0
    }
}
