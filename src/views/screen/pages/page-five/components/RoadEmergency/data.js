import responseIcon from '@/assets/page-five/icon-response.png'
import warningIcon from '@/assets/page-five/icon-warning.png'
import roadAffectedIcon from '@/assets/page-five/icon-road-affected.png'
import disposalRateIcon from '@/assets/page-five/icon-disposal-rate.png'
import baseIcon from '@/assets/page-five/icon-base.png'
import teamIcon from '@/assets/page-five/icon-team.png'
import equipmentIcon from '@/assets/page-five/icon-equipment.png'
import transportIcon from '@/assets/page-five/icon-transport.png'

// 公路应急态势（数值来自 /v1/emergency/road/overview）
export const situationStats = [
    { key: 'response', label: '当前响应', unit: '起', icon: responseIcon, highlight: true },
    { key: 'warning', label: '当前预警', unit: '条', icon: warningIcon },
    { key: 'roadAffected', label: '受影响路段', unit: '条', icon: roadAffectedIcon },
    { key: 'disposalRate', label: '应急处置率', unit: '%', icon: disposalRateIcon }
]

// 公路应急力量（数值来自 /v1/emergency/road/overview 的 resources.distribution.type）
export const forceStats = [
    { key: 'base', label: '应急基地', unit: '个', icon: baseIcon },
    { key: 'team', label: '应急队伍', unit: '支', icon: teamIcon },
    { key: 'equipment', label: '重型设备', unit: '台', icon: equipmentIcon },
    { key: 'transport', label: '应急运力', unit: '辆', icon: transportIcon }
]
