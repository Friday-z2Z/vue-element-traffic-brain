import responseIcon from '@/assets/page-five/icon-response.png'
import warningIcon from '@/assets/page-five/icon-warning.png'
import roadAffectedIcon from '@/assets/page-five/icon-road-affected.png'
import disposalRateIcon from '@/assets/page-five/icon-disposal-rate.png'
import baseIcon from '@/assets/page-five/icon-base.png'
import teamIcon from '@/assets/page-five/icon-team.png'
import equipmentIcon from '@/assets/page-five/icon-equipment.png'
import transportIcon from '@/assets/page-five/icon-transport.png'

// 公路应急态势
export const situationStats = [
    { key: 'response', label: '当前响应', value: 7, unit: '起', icon: responseIcon, highlight: true },
    { key: 'warning', label: '当前预警', value: 18, unit: '条', icon: warningIcon },
    { key: 'roadAffected', label: '受影响路段', value: 18, unit: '条', extra: '126.8km', icon: roadAffectedIcon },
    { key: 'disposalRate', label: '应急处置率', value: 83, unit: '%', icon: disposalRateIcon }
]

// 公路应急力量
export const forceStats = [
    { key: 'base', label: '应急基地', value: 12, unit: '个', icon: baseIcon },
    { key: 'team', label: '应急队伍', value: 45, unit: '支', icon: teamIcon },
    { key: 'equipment', label: '重型设备', value: 328, unit: '台', icon: equipmentIcon },
    { key: 'transport', label: '应急运力', value: 512, unit: '辆', icon: transportIcon }
]
