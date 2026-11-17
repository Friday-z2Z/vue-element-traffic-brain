// 公路 - 重点结构物视图数据
import bridgeIcon from '@/assets/page-one/icon-structure-bridge.png'
import tunnelIcon from '@/assets/page-one/icon-structure-tunnel.png'
import slopeIcon from '@/assets/page-one/icon-structure-slope.png'
import { mileageByRoute } from '../../overview'

// 重点结构物概况
export const structureOverview = [
    { key: 'bridge', value: '324', unit: '座', label: '桥梁', focus: '重点 26 座', icon: bridgeIcon },
    { key: 'tunnel', value: '12', unit: '座', label: '隧道', focus: '重点 4 座', icon: tunnelIcon },
    { key: 'slope', value: '45', unit: '处', label: '边坡', focus: '重点 12 处', icon: slopeIcon }
]

// 技术状况等级分布：三个板块共用路种占比数据
export const structureSections = [
    {
        key: 'bridge',
        title: '桥梁',
        total: '324',
        unit: '座',
        gradeLabel: '一二级',
        gradeValue: '300座',
        gradePercent: '92.6%',
        data: mileageByRoute
    },
    {
        key: 'tunnel',
        title: '隧道',
        total: '12',
        unit: '座',
        gradeLabel: '一二级',
        gradeValue: '11座',
        gradePercent: '91.7%',
        data: mileageByRoute
    },
    {
        key: 'slope',
        title: '边坡',
        total: '45',
        unit: '处',
        gradeLabel: '一二级',
        gradeValue: '40处',
        gradePercent: '88.9%',
        data: mileageByRoute
    }
]

export const gradeTabs = [
    { label: '一类最优 → 五类最差', value: 'all' }
]
