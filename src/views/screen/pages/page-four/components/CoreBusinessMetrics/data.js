import countIcon from '@/assets/page-four/core-icon-count.png'
import incomeIcon from '@/assets/page-four/core-icon-income.png'
import staffIcon from '@/assets/page-four/core-icon-staff.png'
import addedIcon from '@/assets/page-four/core-icon-added.png'
import profitIcon from '@/assets/page-four/core-icon-profit.png'
import rateIcon from '@/assets/page-four/core-icon-rate.png'

export const coreBusinessMetrics = [
    { key: 'count', icon: countIcon, label: '企业数', value: '4,231', unit: '家', change: '+11.8%', tone: 'up' },
    { key: 'staff', icon: staffIcon, label: '从业人员', value: '14.39', unit: '万人', change: '+2.1%', tone: 'up' },
    { key: 'added', icon: addedIcon, label: '增加值', value: '292,820', unit: '万元', change: '+5.4%', tone: 'up' },
    { key: 'income', icon: incomeIcon, label: '营业收入', value: '902,640', unit: '万元', change: '+7.2%', tone: 'up' },
    { key: 'profit', icon: profitIcon, label: '营业利润', value: '83,540', unit: '万元', change: '+3.6%', tone: 'up' },
    { key: 'rate', icon: rateIcon, label: '营业利润率', value: '9.25', unit: '%', change: '-0.8pt', tone: 'down' }
]
