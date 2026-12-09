import request from '@/utils/request'

const get = (url, params) => request({ url, method: 'get', params })

export const budgetOverview = params => get('/v1/governance/budgets/overview', params)
export const budgetProjects = params => get('/v1/governance/budget-projects', params)
export const approvalOverview = params => get('/v1/governance/approvals/overview', params)
export const approvalCases = params => get('/v1/governance/approval-cases', params)
export const approvalDetail = (id, params = {}) => get(`/v1/governance/approval-cases/${encodeURIComponent(id)}`, params)

export const penaltyOverview = params => get('/v1/governance/penalties/overview', params)
export const penaltyCases = params => get('/v1/governance/penalty-cases', params)
export const penaltyDetail = (id, params = {}) => get(`/v1/governance/penalty-cases/${encodeURIComponent(id)}`, params)

export const partyOrganizationsTree = params => get('/v1/governance/party/organizations/tree', params)
export const partyOrganizations = params => get('/v1/governance/party/organizations', params)
export const partyBrands = params => get('/v1/governance/party/brands', params)
export const partyBrandDetail = (id, params = {}) => get(`/v1/governance/party/brands/${encodeURIComponent(id)}`, params)
