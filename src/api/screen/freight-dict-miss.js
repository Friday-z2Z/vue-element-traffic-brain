import request from '@/utils/request'

// ============================================================
// 物畅其流字典接口封装（文件名带 miss 防重名）
// 接口：GET /v1/shared/dictionaries/{type}（字典选项列表查询）
// 返回 data: [{ dictValue, dictLabel }]
// 内存缓存：同一字典类型全局只请求一次，避免多个组件重复拉取；
// 请求失败不缓存，下次调用自动重试。
// ============================================================

const dictCache = {}

// 字典选项列表；失败 / NO_DATA 时返回空数组（由调用方兜底静态枚举），不抛错不弹提示
export function getDictOptions(type) {
    if (!type) return Promise.resolve([])
    if (dictCache[type]) return dictCache[type]
    const promise = request({
        url: `/v1/shared/dictionaries/${type}`,
        method: 'get'
    })
        .then(res => {
            if (!res || !Array.isArray(res.data) || (res.meta && res.meta.dataState === 'NO_DATA')) return []
            return res.data
        })
        .catch(err => {
            console.warn('[物畅其流] 字典接口请求失败', type, err)
            delete dictCache[type]
            return []
        })
    dictCache[type] = promise
    return promise
}

// 字典映射：{ dictValue: dictLabel }，用于编码 → 中文名转换
export function getDictLabelMap(type) {
    return getDictOptions(type).then(options => options.reduce((result, item) => {
        result[item.dictValue] = item.dictLabel
        return result
    }, {}))
}
