import pendingFixIcon from '@/assets/page-six/check-pending-fix.png'
import feedbackIcon from '@/assets/page-six/check-feedback.png'
import reviewIcon from '@/assets/page-six/check-review.png'

export const inspectCenter = {
    value: '4,286',
    unit: '件',
    label: '检查总数'
}

export const inspectSummary = {
    offices: '7',
    targets: '1,842'
}

export const inspectResults = [
    { key: 'pass', label: '检查通过率', percent: 80, current: '3,429', total: '4,286', color: '#4087E9' },
    { key: 'feedback', label: '整改反馈率', percent: 99, current: '648', total: '654', color: '#F28D34' },
    { key: 'review', label: '复查通过率', percent: 30, current: '594', total: '600', color: '#38A1FF' }
]

export const inspectDetails = [
    { key: 'safety', name: '安全处', checked: '862', pending: '186', review: '18', rate: '78.4%' },
    { key: 'transport', name: '运输处', checked: '746', pending: '152', review: '14', rate: '81.2%' },
    { key: 'port', name: '港口处', checked: '638', pending: '128', review: '10', rate: '79.9%' },
    { key: 'road', name: '公路处', checked: '524', pending: '96', review: '6', rate: '83.5%' },
    { key: 'legal', name: '法规处', checked: '412', pending: '58', review: '4', rate: '86.2%' },
    { key: 'tech', name: '科技处', checked: '286', pending: '24', review: '2', rate: '91.6%' },
    { key: 'enforce', name: '市执法队', checked: '818', pending: '10', review: '0', rate: '98.3%' },
    { key: 'total', name: '合计', checked: '4,286', pending: '654', review: '54', rate: '84.7%', total: true }
]

export const inspectCards = [
    { key: 'pending', label: '待整改', value: '654', unit: '件', tone: 'orange', icon: pendingFixIcon },
    { key: 'feedback', label: '整改反馈', value: '554', unit: '件', tone: 'blue', icon: feedbackIcon },
    { key: 'review', label: '待复核', value: '54', unit: '件', tone: 'red', icon: reviewIcon }
]
