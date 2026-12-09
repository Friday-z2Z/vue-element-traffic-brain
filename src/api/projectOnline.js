import request from '@/utils/request'

// 内畅外联 / 工程在线项目接口。路径、参数与响应结构以 trans-brain.Apifox.json 为准。
// 使用相对路径，服务地址由 VUE_APP_BASE_URL / 开发代理统一提供。
const get = (url, params) => request({ url, method: 'get', params, silent: true })

export const getProjects = params => get('/v1/link/projects', params)

export function responseData(response) {
    return response && response.data !== undefined ? response.data : response
}

export function pageData(response) {
    const data = responseData(response) || {}
    return {
        list: Array.isArray(data.list) ? data.list : [],
        total: Number(data.total) || 0,
        page: Number(data.page) || 1,
        pageSize: Number(data.pageSize) || 20,
        meta: response && response.meta
    }
}

// 接口单页最多 100 条；项目主面板和地图共用全量项目，按 total 顺序补齐后续页。
export async function getAllProjects(params = {}) {
    const first = pageData(await getProjects({ ...params, page: 1, pageSize: 100 }))
    const list = [...first.list]
    const pages = Math.min(100, Math.ceil(first.total / first.pageSize))
    for (let page = 2; page <= pages; page++) {
        const next = pageData(await getProjects({ ...params, page, pageSize: first.pageSize }))
        list.push(...next.list)
    }
    return { ...first, list }
}
