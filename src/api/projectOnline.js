import request from '@/utils/request'

// 内畅外联 / 工程在线。路径、参数和响应结构以 2026-12-09 版接口文档为准。
const get = (url, params) => request({ url, method: 'get', params, silent: true })

export const getProjects = params => get('/v1/link/projects', params)
export const getProjectTrends = params => get('/v1/link/projects/trends', params)
export const getProject = (id, params = {}) => get(`/v1/link/projects/${encodeURIComponent(id)}`, params)
export const getProjectTags = params => get('/v1/link/project-tags', params)
export const getRegions = () => get('/v1/shared/regions/tree')
export const getOrganizations = params => get('/v1/shared/organizations', params)
export const searchProjectsByPolygon = data => request({
    url: '/v1/link/projects/spatial-search',
    method: 'post',
    data,
    silent: true
})

export function responseData(response) {
    return response && response.data !== undefined ? response.data : response
}

export function pageData(response) {
    const data = responseData(response) || {}
    return {
        list: Array.isArray(data.list) ? data.list : [],
        total: data.total === null || data.total === undefined ? 0 : Number(data.total) || 0,
        page: Number(data.page) || 1,
        pageSize: Number(data.pageSize) || 20,
        meta: response && response.meta
    }
}

// 文档约定单页最多 100 条。全量面板按 total 顺序补齐后续页，最多保护性读取 100 页。
export async function getAllPages(fetcher, params = {}) {
    const first = pageData(await fetcher({ ...params, page: 1, pageSize: 100 }))
    const list = [...first.list]
    const pages = Math.min(100, Math.ceil(first.total / first.pageSize))
    for (let page = 2; page <= pages; page++) {
        const next = pageData(await fetcher({ ...params, page, pageSize: first.pageSize }))
        list.push(...next.list)
    }
    return { ...first, list }
}

export const getAllProjects = params => getAllPages(getProjects, params)
export const getAllOrganizations = params => getAllPages(getOrganizations, params)
