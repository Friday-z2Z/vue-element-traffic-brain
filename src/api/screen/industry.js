import request from '@/utils/request'

// 企业智服 / 产业地图。接口文档：默认模块.openapi.json
// 只对接 scene=industry。空结果表示该版本没有记录，页面不回填演示值。
// 金额单位按字段说明读取（总览里的金额是 CNY）。null 不是 0。

const get = (url, params) => request({
    url,
    method: 'get',
    params,
    silent: true
})

// 企业经济指标快照清单
export function getIndustryEnterprises(params) {
    return get('/v1/enterprise/industry/enterprises', params)
}

// 企业经济指标快照详情
export function getIndustryEnterpriseDetail(id, params) {
    return get(`/v1/enterprise/industry/enterprises/${id}`, params)
}

// 产业地图主体与点位清单
export function getIndustrySubjects(params) {
    return get('/v1/enterprise/industry/subjects', params)
}

// 产业地图主体与点位详情
export function getIndustrySubjectDetail(id, params) {
    return get(`/v1/enterprise/industry/subjects/${id}`, params)
}

// 产业经济总览
export function getIndustryOverview(params) {
    return get('/v1/enterprise/industry/overview', params)
}

// 产业地图图表观测查询。panelCode 来自图表目录。
export function getIndustryIndicators(params) {
    return get('/v1/enterprise/industry/indicators', params)
}

// 产业地图图表目录。pageCode：overview、rail、road、water、air、pipeline、multimodal、storage、post、other
export function getIndustryPanels(params) {
    return get('/v1/enterprise/panels', params)
}
