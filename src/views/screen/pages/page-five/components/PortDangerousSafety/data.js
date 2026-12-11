import videoWarning from '@/assets/page-five/icon-video-warning.png'
import hotWork from '@/assets/page-five/icon-hot-work.png'
import tempPower from '@/assets/page-five/icon-temp-power.png'
import deviceWarning from '@/assets/page-five/icon-device-warning.png'
import portTeam from '@/assets/page-five/icon-port-team.png'
import warehouse from '@/assets/page-five/icon-warehouse.png'
import expert from '@/assets/page-five/icon-expert.png'
import portEquipment from '@/assets/page-five/icon-port-equipment.png'

// 作业安全预警（今日）：数值来自 /v1/emergency/port/warnings/overview 的 distribution.type
export const warningStats = [
    { key: 'video', label: '视频识别预警', unit: '条', icon: videoWarning },
    { key: 'hotWork', label: '动火作业预警', unit: '条', icon: hotWork },
    { key: 'tempPower', label: '受临时用电预警', unit: '条', icon: tempPower },
    { key: 'device', label: '设备异常预警', unit: '条', icon: deviceWarning }
]

// 港口应急力量：数值来自 /v1/emergency/resources/overview?domain=port 的 distribution.type
export const forceStats = [
    { key: 'team', label: '应急队伍', unit: '支', icon: portTeam },
    { key: 'warehouse', label: '应急仓库', unit: '个', icon: warehouse },
    { key: 'expert', label: '应急专家', unit: '人', icon: expert },
    { key: 'equipment', label: '应急设备', unit: '台', icon: portEquipment }
]
