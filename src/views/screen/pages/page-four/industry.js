// 企业智服页左侧顶部分类（ScreenSegmenter 使用）
//
// 2026-12-10 对齐后端实测口径：industryCode 真实枚举只有
// road(67) / water(13) / rail(12) / air(6) / postal(6)，
// 原来直传 transport / port / vehicle / construction 后端不认识，返回 total=0。
// 五个条线的真实取值分散在两个维度（均实测有数据）：
//   industryCode : 公路=road 67、港航=water 13
//   businessType : 运输=passenger,freight 68（支持逗号多值）、机动车=repair 13、交建=construction 21
// query 字段即该条线实际传给接口的筛选参数；value 保持原值不变（页面状态键沿用）。
export const industryOptions = [
    { label: '公路', value: 'road', query: { industryCode: 'road' }},
    { label: '运输', value: 'transport', query: { businessType: 'passenger,freight' }},
    { label: '港航', value: 'water', query: { industryCode: 'water' }},
    { label: '机动车', value: 'vehicle', query: { businessType: 'repair' }},
    { label: '交建', value: 'construction', query: { businessType: 'construction' }}
]

// 默认选中「公路」
export const defaultIndustry = 'road'

/**
 * 条线 value → 接口筛选参数（industryCode 或 businessType）。
 * 未匹配时返回空对象（不带行业条件 = 全量）。
 */
export function industryQueryOf(value) {
    const hit = industryOptions.find(item => item.value === value)
    return hit ? { ...hit.query } : {}
}
