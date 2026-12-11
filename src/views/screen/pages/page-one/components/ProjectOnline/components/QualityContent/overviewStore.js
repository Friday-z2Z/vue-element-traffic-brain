import { getQualityOverview, getAttendancePunchesOverview } from '@/api/link/quality'
import { getCurrentMonth } from '@/views/screen/utils/date'

// 面板主体与标题栏 extra 共用同一次总览请求，避免同屏重复拉取
let overviewPromise = null

export function loadQualityOverview() {
    if (!overviewPromise) {
        overviewPromise = Promise.all([
            getQualityOverview(),
            getAttendancePunchesOverview({ month: getCurrentMonth() }).catch(() => null)
        ])
            .then(([res, punches]) => ({
                ...(res?.data || {}),
                monthlyPunches: punches?.data?.dataState === 'AVAILABLE' ? punches.data : null
            }))
            .catch(error => {
                overviewPromise = null
                throw error
            })
    }
    return overviewPromise
}
