import request from '@/utils/request'

// 内畅外联-工程在线「项目进度监管」模块接口封装（接口文档：内畅外联接口/工程在线 章节）
// 范围说明：以下三个接口经评估暂无 UI 消费点，未封装（详见对接报告）：
//  - GET /v1/link/project-tags       项目标签列表查询：标签编码（重点/省重点/高速公路等）与现有筛选器、标签位无对应
//  - GET /v1/link/planning-projects  规划项目分页查询：前期谋划展示位已由前期储备项目（project-reserves）覆盖
//  - GET /v1/link/source-identifiers 来源标识映射分页查询：页面无来源标识展示位

// 1. 重点项目推进总览查询（含项目进度和投资进度）
export function getProjectsOverview(params) {
    return request({
        url: '/v1/link/projects/overview',
        method: 'get',
        params
    })
}

// 3. 地图检索、项目进度和投资进度列表查询
export function getProjects(params) {
    return request({
        url: '/v1/link/projects',
        method: 'get',
        params
    })
}

// 4. 项目问题监测总览查询
export function getIssuesOverview(params) {
    return request({
        url: '/v1/link/projects/issues/overview',
        method: 'get',
        params
    })
}

// 5. 项目详情查询
export function getProjectDetail(id, params) {
    return request({
        url: `/v1/link/projects/${id}`,
        method: 'get',
        params
    })
}

// 6. 项目进度填报记录列表查询
export function getProjectProgressList(params) {
    return request({
        url: '/v1/link/project-progress',
        method: 'get',
        params
    })
}

// 7. 项目标段分页查询
export function getProjectSections(params) {
    return request({
        url: '/v1/link/project-sections',
        method: 'get',
        params
    })
}

// 8. 项目结构进度、征地迁改记录列表查询
export function getProjectComponents(params) {
    return request({
        url: '/v1/link/project-components',
        method: 'get',
        params
    })
}

// 9. 工程分项计划与实绩分页查询
export function getProjectWorkTargets(params) {
    return request({
        url: '/v1/link/project-work-targets',
        method: 'get',
        params
    })
}

// 10. 项目批复节点列表查询
export function getProjectStages(params) {
    return request({
        url: '/v1/link/project-stages',
        method: 'get',
        params
    })
}

// 11. 前期阶段子事项分页查询
export function getProjectMilestones(params) {
    return request({
        url: '/v1/link/project-milestones',
        method: 'get',
        params
    })
}

// 12. 项目问题记录列表查询
export function getProjectIssues(params) {
    return request({
        url: '/v1/link/project-issues',
        method: 'get',
        params
    })
}

// 13. 项目问题记录详情查询
export function getProjectIssueDetail(id, params) {
    return request({
        url: `/v1/link/project-issues/${id}`,
        method: 'get',
        params
    })
}

// 14. 前期储备项目列表查询
export function getProjectReserves(params) {
    return request({
        url: '/v1/link/project-reserves',
        method: 'get',
        params
    })
}

// 15. 前期储备项目总览查询
export function getProjectReservesOverview(params) {
    return request({
        url: '/v1/link/project-reserves/overview',
        method: 'get',
        params
    })
}

// 16. 前期储备项目详情查询
export function getProjectReserveDetail(id, params) {
    return request({
        url: `/v1/link/project-reserves/${id}`,
        method: 'get',
        params
    })
}
