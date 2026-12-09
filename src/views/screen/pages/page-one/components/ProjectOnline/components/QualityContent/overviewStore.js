import { getQualityOverview } from '@/api/link/quality'

// 面板主体与标题栏 extra 共用同一次总览请求，避免同屏重复拉取
let overviewPromise = null

export function loadQualityOverview() {
    if (!overviewPromise) {
        overviewPromise = getQualityOverview()
            .then(res => res?.data || {})
            .catch(error => {
                overviewPromise = null
                throw error
            })
    }
    return overviewPromise
}
