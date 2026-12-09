// 公路 - 重点结构物视图数据映射
// 接口 GET /v1/link/structures/overview?domain=road
import bridgeIcon from '@/assets/page-one/icon-structure-bridge.png'
import tunnelIcon from '@/assets/page-one/icon-structure-tunnel.png'
import slopeIcon from '@/assets/page-one/icon-structure-slope.png'
import { facilityTypeLabels } from '../../constants'

const cardMeta = {
    bridge: { unit: '座', label: '桥梁', icon: bridgeIcon },
    tunnel: { unit: '座', label: '隧道', icon: tunnelIcon },
    slope: { unit: '处', label: '边坡', icon: slopeIcon }
}

const typeOrder = ['bridge', 'tunnel', 'slope']

const findByType = (dist, key) =>
    ((dist && dist.facilityType) || []).find(item => item.dimension === key)

// 重点结构物概况：value = distribution.facilityType 各项 total；
// 重点数量 = 按 facilityType 分别请求 keyStructure=yes 的 data.overview.total（缺请求/失败置空）
export function buildStructureOverview(dist, focusTotals) {
    return typeOrder.map((key) => {
        const found = findByType(dist, key)
        const focus = focusTotals && focusTotals[key] != null ? focusTotals[key] : ''
        return {
            key,
            value: found && found.total != null ? found.total : '',
            ...cardMeta[key],
            focus
        }
    })
}

// 技术状况等级分布：接口未承诺 conditionGrade 维度，等级饼图与需处治统计置空，仅展示总量
export function buildStructureSections(dist) {
    return typeOrder.map((key) => {
        const found = findByType(dist, key)
        return {
            key,
            title: facilityTypeLabels[key],
            total: found && found.total != null ? found.total : '',
            unit: cardMeta[key].unit,
            gradeLabel: '',
            gradeValue: '',
            gradePercent: '',
            data: []
        }
    })
}
