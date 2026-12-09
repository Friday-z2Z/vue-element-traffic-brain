import request from '@/utils/request'
// 需要恢复模拟数据时，可启用以下两行，并在 get 中调用 mockOneThing。
// import { mockOneThing } from './oneThingMock'
// const get = (url, params) => Promise.resolve(mockOneThing(url, params))

const get = (url, params) => request({ url, method: 'get', params })

export const getSubmissions = params => get('/v1/governance/submissions/overview', params)
export const getInspections = params => get('/v1/governance/inspections/overview', params)
export const getPersonnelOverview = params => get('/v1/governance/personnel-changes/overview', params)
export const getPersonnelList = params => get('/v1/governance/personnel-changes', params)
