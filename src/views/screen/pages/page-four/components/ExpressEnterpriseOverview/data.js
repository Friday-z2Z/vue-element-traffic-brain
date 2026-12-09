import volumeIcon from '@/assets/page-four/postal-volume-icon.png'
import outletIcon from '@/assets/page-four/postal-outlet-icon.png'
import staffIcon from '@/assets/page-four/postal-staff-icon.png'

export const stats = [
    { label: '业务量', value: '11,300', unit: '万件', icon: volumeIcon },
    { label: '网点', value: '1,132', unit: '个', icon: outletIcon },
    { label: '从业人员', value: '5,500', unit: '个', icon: staffIcon }
]

export const headers = ['企业', '网点（个）', '从业人员（人）', '业务量（万件）', '业务收入（万元）']

export const rows = [
    { enterprise: '宁波顺丰速运', outlets: '286', staff: '1,520', volume: '4,120', revenue: '17,860' },
    { enterprise: '宁波邮政(EMS)', outlets: '246', staff: '1,240', volume: '2,860', revenue: '11,240' },
    { enterprise: '宁波中通快递', outlets: '186', staff: '860', volume: '1,680', revenue: '5,120' },
    { enterprise: '宁波圆通速递', outlets: '164', staff: '720', volume: '1,240', revenue: '3,860' },
    { enterprise: '宁波韵达货运', outlets: '132', staff: '640', volume: '780', revenue: '2,420' },
    { enterprise: '宁波申通快递', outlets: '118', staff: '520', volume: '620', revenue: '1,860' }
]
