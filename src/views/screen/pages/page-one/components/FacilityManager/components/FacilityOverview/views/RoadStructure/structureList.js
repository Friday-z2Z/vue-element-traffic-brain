// 重点结构物清单弹窗数据（隧道 / 边坡 / 桥梁）
import tunnelIcon from '@/assets/page-one/icon-dialog-tunnel.png'
import slopeIcon from '@/assets/page-one/icon-dialog-slope.png'
import bridgeIcon from '@/assets/page-one/icon-dialog-bridge.png'
import structureIcon from '@/assets/page-one/icon-dialog-structure.png'
import focusIcon from '@/assets/page-one/icon-dialog-focus.png'
import treatmentIcon from '@/assets/page-one/icon-dialog-treatment.png'

export const gradeOptions = [
    { label: '全部等级', value: 'all' },
    { label: '一类', value: '一类' },
    { label: '二类', value: '二类' },
    { label: '三类', value: '三类' },
    { label: '四类', value: '四类' },
    { label: '五类', value: '五类' }
]

export const districtOptions = [
    { label: '全部区县', value: 'all' },
    { label: '余姚市', value: '余姚市' },
    { label: '北仑区', value: '北仑区' },
    { label: '象山县', value: '象山县' },
    { label: '鄞州区', value: '鄞州区' },
    { label: '镇海区', value: '镇海区' },
    { label: '奉化区', value: '奉化区' },
    { label: '宁海县', value: '宁海县' },
    { label: '海曙区', value: '海曙区' },
    { label: '慈溪市', value: '慈溪市' }
]

const slopeTypeOptions = [
    { label: '全部类型', value: 'all' },
    { label: '岩质', value: '岩质' },
    { label: '土质', value: '土质' }
]

const bridgeTypeOptions = [
    { label: '全部类型', value: 'all' },
    { label: '特大桥', value: '特大桥' },
    { label: '大桥', value: '大桥' },
    { label: '中桥', value: '中桥' },
    { label: '小桥', value: '小桥' }
]

const baseFilterGroups = [
    { key: 'grade', label: '技术状况等级', options: gradeOptions, width: 116 },
    { key: 'district', label: '所属区县', options: districtOptions, width: 116 }
]

const stat = (key, label, value, unit, icon, tone) => ({ key, label, value, unit, icon, tone })

export const structureConfigs = {
    tunnel: {
        title: '隧道清单',
        detailTitle: '隧道详情',
        nameLabel: '隧道名称',
        namePlaceholder: '请输入隧道名称',
        stats: [
            stat('tunnel', '隧道', '12', '座', tunnelIcon, 'blue'),
            stat('structure', '重点结构物', '12', '座', structureIcon, 'cyan'),
            stat('focus', '重点', '4', '座', focusIcon, 'red'),
            stat('treatment', '需处治（四类及以下）', '1', '座', treatmentIcon, 'orange')
        ],
        filterGroups: baseFilterGroups,
        columns: [
            { key: 'index', label: '序号', flex: 0.45 },
            { key: 'code', label: '隧道编号', flex: 0.95 },
            { key: 'name', label: '隧道名称', flex: 1.55 },
            { key: 'route', label: '所属路线', flex: 1.25 },
            { key: 'district', label: '所属区县', flex: 0.75 },
            { key: 'length', label: '隧道长度(m)', flex: 0.95 },
            { key: 'grade', label: '技术状况', flex: 0.75 },
            { key: 'focus', label: '是否重点', flex: 0.7 },
            { key: 'built', label: '建成时间', flex: 0.85 },
            { key: 'action', label: '操作', flex: 0.5 }
        ],
        rows: [
            { code: 'SD-0001', name: '四明山隧道', route: 'S213 省道', district: '余姚市', length: '3,260', grade: '一类', gradeTone: 'good', focus: '重点', built: '2018-10' },
            { code: 'SD-0002', name: '白岭峰隧道', route: 'S1 甬台温高速', district: '北仑区', length: '1,850', grade: '一类', gradeTone: 'good', focus: '重点', built: '2016-08' },
            { code: 'SD-0003', name: '象山港海底隧道', route: 'S202 省道', district: '象山县', length: '4,120', grade: '二类', gradeTone: 'normal', focus: '重点', built: '2023-05' },
            { code: 'SD-0004', name: '望海岭隧道', route: 'G15 沈海高速', district: '鄞州区', length: '1,240', grade: '二类', gradeTone: 'normal', focus: '重点', built: '2015-04' },
            { code: 'SD-0005', name: '九龙山隧道', route: 'G329 国道', district: '镇海区', length: '860', grade: '二类', gradeTone: 'normal', focus: '—', built: '2010-09' },
            { code: 'SD-0006', name: '亭下隧道', route: 'S214 省道', district: '奉化区', length: '620', grade: '三类', gradeTone: 'warn', focus: '—', built: '2007-06' },
            { code: 'SD-0007', name: '双峰隧道', route: 'S309 省道', district: '宁海县', length: '1,480', grade: '一类', gradeTone: 'good', focus: '—', built: '2019-12' },
            { code: 'SD-0008', name: '溪口隧道', route: 'X012 县道', district: '奉化区', length: '420', grade: '二类', gradeTone: 'normal', focus: '—', built: '2004-08' },
            { code: 'SD-0009', name: '横街隧道', route: 'G92 杭甬高速', district: '海曙区', length: '980', grade: '一类', gradeTone: 'good', focus: '—', built: '2013-11' },
            { code: 'SD-0010', name: '前湾隧道', route: 'S20 甬舟高速', district: '慈溪市', length: '1,150', grade: '二类', gradeTone: 'normal', focus: '—', built: '2021-03' }
        ]
    },
    slope: {
        title: '边坡清单',
        detailTitle: '边坡详情',
        nameLabel: '边坡名称',
        namePlaceholder: '请输入边坡名称',
        stats: [
            stat('slope', '边坡', '45', '处', slopeIcon, 'blue'),
            stat('structure', '重点结构物', '12', '座', structureIcon, 'cyan'),
            stat('focus', '重点', '12', '座', focusIcon, 'red'),
            stat('treatment', '需处治（四类及以下）', '1', '座', treatmentIcon, 'orange')
        ],
        filterGroups: [
            { key: 'type', label: '边坡类型', options: slopeTypeOptions, width: 116 },
            ...baseFilterGroups
        ],
        columns: [
            { key: 'index', label: '序号', flex: 0.45 },
            { key: 'code', label: '边坡编号', flex: 0.95 },
            { key: 'name', label: '边坡名称', flex: 1.55 },
            { key: 'route', label: '所属路线', flex: 1.25 },
            { key: 'district', label: '所属区县', flex: 0.75 },
            { key: 'type', label: '边坡类型', flex: 0.7 },
            { key: 'height', label: '坡高(m)', flex: 0.75 },
            { key: 'grade', label: '技术状况', flex: 0.75 },
            { key: 'focus', label: '是否重点', flex: 0.7 },
            { key: 'monitor', label: '监测方式', flex: 0.9 },
            { key: 'action', label: '操作', flex: 0.5 }
        ],
        rows: [
            { code: 'BP-0001', name: '甬金高速 K36 左侧边坡', route: 'S24 甬金高速', district: '奉化区', type: '岩质', height: '38', grade: '一类', gradeTone: 'good', focus: '重点', monitor: '自动化监测' },
            { code: 'BP-0002', name: '四明山盘山段边坡', route: 'S213 省道', district: '余姚市', type: '土质', height: '52', grade: '二类', gradeTone: 'normal', focus: '重点', monitor: '自动化监测' },
            { code: 'BP-0003', name: '象山港通港边坡', route: 'S202 省道', district: '象山县', type: '土质', height: '24', grade: '三类', gradeTone: 'warn', focus: '重点', monitor: '人工巡检' },
            { code: 'BP-0004', name: '宁海坳头边坡', route: 'S314 省道', district: '宁海县', type: '岩质', height: '41', grade: '二类', gradeTone: 'normal', focus: '重点', monitor: '自动化监测' },
            { code: 'BP-0005', name: '镇海九龙湖边坡', route: 'G329 国道', district: '镇海区', type: '土质', height: '18', grade: '一类', gradeTone: 'good', focus: '—', monitor: '人工巡检' },
            { code: 'BP-0006', name: '鄞州东钱湖边坡', route: 'S309 省道', district: '鄞州区', type: '土质', height: '22', grade: '二类', gradeTone: 'normal', focus: '—', monitor: '人工巡检' },
            { code: 'BP-0007', name: '北仑穿山边坡', route: 'G15 沈海高速', district: '北仑区', type: '岩质', height: '46', grade: '四类', gradeTone: 'danger', focus: '重点', monitor: '自动化监测' },
            { code: 'BP-0008', name: '海曙横街边坡', route: 'G92 杭甬高速', district: '海曙区', type: '土质', height: '16', grade: '一类', gradeTone: 'good', focus: '—', monitor: '人工巡检' },
            { code: 'BP-0009', name: '慈溪前湾边坡', route: 'S20 甬舟高速', district: '慈溪市', type: '土质', height: '20', grade: '二类', gradeTone: 'normal', focus: '—', monitor: '人工巡检' },
            { code: 'BP-0010', name: '奉化溪口边坡', route: 'X012 县道', district: '奉化区', type: '岩质', height: '33', grade: '三类', gradeTone: 'warn', focus: '—', monitor: '人工巡检' }
        ]
    },
    bridge: {
        title: '桥梁清单',
        detailTitle: '桥梁详情',
        nameLabel: '桥梁名称',
        namePlaceholder: '请输入桥梁名称',
        stats: [
            stat('bridge', '桥梁', '324', '座', bridgeIcon, 'blue'),
            stat('structure', '重点结构物', '4', '座', structureIcon, 'cyan'),
            stat('focus', '重点', '26', '座', focusIcon, 'red'),
            stat('treatment', '需处治（四类及以下）', '0', '座', treatmentIcon, 'orange')
        ],
        filterGroups: [
            { key: 'type', label: '桥梁类型', options: bridgeTypeOptions, width: 116 },
            ...baseFilterGroups
        ],
        columns: [
            { key: 'index', label: '序号', flex: 0.45 },
            { key: 'code', label: '桥梁编号', flex: 0.95 },
            { key: 'name', label: '桥梁名称', flex: 1.55 },
            { key: 'route', label: '所属路线', flex: 1.25 },
            { key: 'district', label: '所属区县', flex: 0.75 },
            { key: 'type', label: '桥梁类型', flex: 0.75 },
            { key: 'length', label: '全长(m)', flex: 0.8 },
            { key: 'grade', label: '技术状况', flex: 0.75 },
            { key: 'focus', label: '是否重点', flex: 0.7 },
            { key: 'built', label: '建成时间', flex: 0.85 },
            { key: 'action', label: '操作', flex: 0.5 }
        ],
        rows: [
            { code: 'QL-0001', name: '甬江特大桥', route: 'G15 沈海高速', district: '北仑区', type: '特大桥', length: '1,680', grade: '一类', gradeTone: 'good', focus: '重点', built: '2019-11' },
            { code: 'QL-0002', name: '白峰大桥', route: 'S1 甬台温高速', district: '北仑区', type: '大桥', length: '860', grade: '一类', gradeTone: 'good', focus: '重点', built: '2016-08' },
            { code: 'QL-0003', name: '观海卫大桥', route: 'G228 国道', district: '慈溪市', type: '大桥', length: '640', grade: '二类', gradeTone: 'normal', focus: '重点', built: '2013-05' },
            { code: 'QL-0004', name: '镇江大桥', route: 'S203 省道', district: '海曙区', type: '大桥', length: '520', grade: '二类', gradeTone: 'normal', focus: '—', built: '2011-09' },
            { code: 'QL-0005', name: '九龙湖大桥', route: 'G329 国道', district: '镇海区', type: '中桥', length: '380', grade: '三类', gradeTone: 'warn', focus: '重点', built: '2008-06' },
            { code: 'QL-0006', name: '鄞江桥', route: 'X001 县道', district: '海曙区', type: '中桥', length: '260', grade: '二类', gradeTone: 'normal', focus: '—', built: '2005-04' },
            { code: 'QL-0007', name: '龙观桥', route: 'Y202 乡道', district: '海曙区', type: '小桥', length: '98', grade: '三类', gradeTone: 'warn', focus: '—', built: '2002-10' },
            { code: 'QL-0008', name: '象山港大桥', route: 'S19 甬莞高速', district: '象山县', type: '特大桥', length: '1,375', grade: '一类', gradeTone: 'good', focus: '重点', built: '2012-12' },
            { code: 'QL-0009', name: '招宝山大桥', route: 'S20 甬舟高速', district: '镇海区', type: '大桥', length: '720', grade: '四类', gradeTone: 'danger', focus: '重点', built: '2009-03' },
            { code: 'QL-0010', name: '前金线桥', route: 'S24 甬金高速', district: '奉化区', type: '中桥', length: '310', grade: '二类', gradeTone: 'normal', focus: '—', built: '2015-07' }
        ]
    }
}

export const tableTotal = 10165
export const tablePageSize = 10
export const tableTotalPages = 1017
