import repairIcon from '@/assets/page-four/other-repair-icon.png'
import trainingIcon from '@/assets/page-four/other-training-icon.png'
import inspectionIcon from '@/assets/page-four/other-inspection-icon.png'

export const stats = [
    { label: '维修', value: '12,466', unit: '家', sub: '规上企业占行业 26.8%', icon: repairIcon },
    { label: '驾培', value: '86', unit: '家', sub: '教练车 1,286 辆', icon: trainingIcon },
    { label: '检测', value: '580', unit: '家', sub: '检测智能线 286 条', icon: inspectionIcon }
]

export const districts = ['鄞州', '海曙', '北仑', '慈溪', '余姚', '其他']

export const series = [
    { name: '维修', color: '#2f6bff', topColor: '#2f6bff', data: [45, 43, 35, 27, 27, 27] },
    { name: '驾培', color: '#ffa53d', topColor: '#ffa53d', data: [40, 55, 18, 26, 27, 27] },
    { name: '检测', color: '#8dbcf7', topColor: '#8dbcf7', data: [60, 30, 58, 42, 58, 58] }
]
