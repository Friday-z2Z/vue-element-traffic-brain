import request from '@/utils/request'

// ============================================================
// 工程在线（ProjectOnline · page-one）共享字典接口封装
// 接口文档：trans-brain (3).md「字典表等公共接口/字典与行政区划」
// 命名带 -miss 标注：信用监管 / 项目进度监管接口对接专用，多人协同开发防重名
// ============================================================

// 字典选项列表查询
// type：字典类型编码（如 credit_grade）；返回 data 为 [{ dictValue, dictLabel }]
export function getDictOptions(type) {
    return request({
        url: `/v1/shared/dictionaries/${type}`,
        method: 'get'
    })
}
