import pendingIcon from '@/assets/page-five/icon-pending.png'
import processingIcon from '@/assets/page-five/icon-processing.png'
import disposedIcon from '@/assets/page-five/icon-disposed.png'

// 应急事件统计（数值来自 /v1/emergency/road/overview events.overview）
export const eventStats = [
    { key: 'pending', label: '待处置', unit: '起', icon: pendingIcon, tone: 'pending' },
    { key: 'processing', label: '处理中', unit: '起', icon: processingIcon, tone: 'processing' },
    { key: 'disposed', label: '已处置', unit: '起', icon: disposedIcon, tone: 'disposed' }
]
