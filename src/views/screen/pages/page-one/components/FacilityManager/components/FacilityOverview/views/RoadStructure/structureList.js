// 重点结构物清单弹窗（桥梁 / 隧道 / 边坡）：配置 + 接口行映射
// 接口 GET /v1/link/structures（facilityType=bridge|tunnel|slope，分页）
import tunnelIcon from '@/assets/page-one/icon-dialog-tunnel.png'
import slopeIcon from '@/assets/page-one/icon-dialog-slope.png'
import bridgeIcon from '@/assets/page-one/icon-dialog-bridge.png'
import structureIcon from '@/assets/page-one/icon-dialog-structure.png'
import focusIcon from '@/assets/page-one/icon-dialog-focus.png'
import treatmentIcon from '@/assets/page-one/icon-dialog-treatment.png'
import { formatNumber } from '../../overview'
import { conditionGradeTone } from '../../constants'

// 技术状况等级：接口文档未给出 conditionGrade 枚举取值，先按一类~五类传值，联调后调整
export const gradeOptions = [
    { label: '全部等级', value: 'all' },
    { label: '一类', value: '一类' },
    { label: '二类', value: '二类' },
    { label: '三类', value: '三类' },
    { label: '四类', value: '四类' },
    { label: '五类', value: '五类' }
]

// 所属区县下拉由 getSharedRegions 动态生成，此处仅保留「全部」占位
export const districtOptions = [
    { label: '全部区县', value: 'all' }
]

// 桥梁/边坡类型：接口文档未给出 structureType 枚举取值，先保留原选项，联调后调整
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

const stat = (key, label, icon, tone) => ({ key, label, icon, tone })

export const structureConfigs = {
    tunnel: {
        title: '隧道清单',
        detailTitle: '隧道详情',
        nameLabel: '隧道名称',
        namePlaceholder: '请输入隧道名称',
        facilityType: 'tunnel',
        stats: [
            stat('tunnel', '隧道', tunnelIcon, 'blue'),
            stat('structure', '重点结构物', structureIcon, 'cyan'),
            stat('focus', '重点', focusIcon, 'red'),
            stat('treatment', '需处治（四类及以下）', treatmentIcon, 'orange')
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
        ]
    },
    slope: {
        title: '边坡清单',
        detailTitle: '边坡详情',
        nameLabel: '边坡名称',
        namePlaceholder: '请输入边坡名称',
        facilityType: 'slope',
        stats: [
            stat('slope', '边坡', slopeIcon, 'blue'),
            stat('structure', '重点结构物', structureIcon, 'cyan'),
            stat('focus', '重点', focusIcon, 'red'),
            stat('treatment', '需处治（四类及以下）', treatmentIcon, 'orange')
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
        ]
    },
    bridge: {
        title: '桥梁清单',
        detailTitle: '桥梁详情',
        nameLabel: '桥梁名称',
        namePlaceholder: '请输入桥梁名称',
        facilityType: 'bridge',
        stats: [
            stat('bridge', '桥梁', bridgeIcon, 'blue'),
            stat('structure', '重点结构物', structureIcon, 'cyan'),
            stat('focus', '重点', focusIcon, 'red'),
            stat('treatment', '需处治（四类及以下）', treatmentIcon, 'orange')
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
        ]
    }
}

// 列表/详情记录映射：结构物长度取 lengthMetres（米）
export const mapStructureRow = (item = {}) => ({
    id: item.id,
    code: item.recordCode || '',
    name: item.name || '',
    route: item.routeName || '',
    district: item.regionName || '',
    type: item.structureType || '',
    length: item.lengthMetres != null ? formatNumber(item.lengthMetres) : '',
    height: item.slopeHeight != null ? formatNumber(item.slopeHeight) : '',
    grade: item.conditionGrade || '',
    gradeTone: conditionGradeTone(item.conditionGrade),
    focus: item.keyStructure == null ? '—' : (item.keyStructure === 'yes' ? '重点' : '—'),
    monitor: item.monitoringMethod || '',
    built: item.builtOn || ''
})

export const mapStructureDetail = mapStructureRow
