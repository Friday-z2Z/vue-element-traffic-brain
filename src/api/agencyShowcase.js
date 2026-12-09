import request from '@/utils/request'

export const showcaseArchives = params => request({ baseURL: '', url: '/archive-showcase/archives', method: 'get', params, silent: true })

export function showcaseAttachment(archiveId, fileId, download = false) {
    if (!/^\d+$/.test(String(archiveId)) || !/^\d+$/.test(String(fileId))) return ''
    return `/archive-showcase/archives/${encodeURIComponent(archiveId)}/attachments/${encodeURIComponent(fileId)}${download ? '?download=true' : ''}`
}
