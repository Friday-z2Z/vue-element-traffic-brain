import pendingIcon from '@/assets/page-five/icon-pending.png'
import processingIcon from '@/assets/page-five/icon-processing.png'
import disposedIcon from '@/assets/page-five/icon-disposed.png'

export const eventStats = [
    { key: 'pending', label: '待处置', value: 5, unit: '起', icon: pendingIcon, tone: 'pending' },
    { key: 'processing', label: '处理中', value: 9, unit: '起', icon: processingIcon, tone: 'processing' },
    { key: 'disposed', label: '已处置', value: 32, unit: '起', icon: disposedIcon, tone: 'disposed' }
]

// 按统计项分组，点击顶部统计项时切换下方列表
export const eventListByStatus = {
    pending: [
        { key: 'p1', label: '路面塌陷', road: 'G92杭州湾环线', time: '18:20', status: 'pending', color: '#f5483b' },
        { key: 'p2', label: '桥梁异常', road: 'S5甬台温高速', time: '17:05', status: 'pending', color: '#f5483b' },
        { key: 'p3', label: '交通事故', road: 'G15沈海高速', time: '16:40', status: 'pending', color: '#ff9f2e' },
        { key: 'p4', label: '车辆自燃', road: '宁波绕城高速', time: '14:12', status: 'pending', color: '#f5483b' }
    ],
    processing: [
        { key: 'd1', label: '车辆抛锚', road: 'S71余姚高速', time: '6:25', status: 'processing', color: '#ff9f2e' },
        { key: 'd2', label: '道路封闭', road: 'G1522常台高速', time: '5:50', status: 'processing', color: '#f5483b' },
        { key: 'd3', label: '货物撒漏', road: 'G92杭州湾环线', time: '4:30', status: 'processing', color: '#ff9f2e' },
        { key: 'd4', label: '护栏损坏', road: 'S214省道', time: '3:18', status: 'processing', color: '#f5483b' }
    ],
    disposed: [
        { key: 'c1', label: '树木倒伏', road: 'S213省道', time: '5:10', status: 'disposed', color: '#18b57a' },
        { key: 'c2', label: '路面结冰', road: '象山港大桥', time: '4:45', status: 'disposed', color: '#18b57a' },
        { key: 'c3', label: '交通事故', road: 'G15沈海高速', time: '3:20', status: 'disposed', color: '#2d87ff' },
        { key: 'c4', label: '设备故障', road: '宁波北收费站', time: '2:10', status: 'disposed', color: '#18b57a' }
    ]
}
