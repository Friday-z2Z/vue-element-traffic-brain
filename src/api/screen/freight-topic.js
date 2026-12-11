import request from '@/utils/request'

const cardPath = (topic, card) => `/v1/freight/topics/${encodeURIComponent(topic)}/cards/${encodeURIComponent(card)}`
const tablePath = (topic, card, table) => `${cardPath(topic, card)}/tables/${encodeURIComponent(table)}/rows`
const get = (url, params) => request({ url, method: 'get', params, silent: true })

export const getMapLayers = params => get('/v1/freight/map/layers', params)
export const getMapFeatures = params => get('/v1/freight/map/features', params)
export const getTopicCardOverview = (topic, card, params) => get(`${cardPath(topic, card)}/overview`, params)
export const getTopicCardDetail = (topic, card, params) => get(`${cardPath(topic, card)}/detail`, params)
export const getTopicTableRows = (topic, card, table, params) => get(tablePath(topic, card, table), params)
export const getTopicTableRow = (topic, card, table, id, params) => get(`${tablePath(topic, card, table)}/${encodeURIComponent(id)}`, params)
export const getTopicChildRows = (topic, card, table, id, child, params) => get(`${tablePath(topic, card, table)}/${encodeURIComponent(id)}/tables/${encodeURIComponent(child)}/rows`, params)
