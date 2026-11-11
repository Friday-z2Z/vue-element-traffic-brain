// 通用文件下载函数
export function downloadFile(
    res, // 文件二进制数据/响应体
    name = '', // 自定义文件名（可选）
    fileType = 'xlsx' // 文件类型（默认xlsx，支持pdf、csv、jpg、txt等）
) {
    const mimeTypes = {
        xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        xls: 'application/vnd.ms-excel',
        csv: 'text/csv',
        pdf: 'application/pdf',
        doc: 'application/msword',
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        gif: 'image/gif',
        txt: 'text/plain',
        zip: 'application/zip',
        rar: 'application/x-rar-compressed'
    }

    const mimeType = mimeTypes[fileType.toLowerCase()] || 'application/octet-stream'

    const blob = new Blob([res], { type: mimeType })

    const ext = fileType.startsWith('.') ? fileType.slice(1) : fileType
    const targetSuffix = `.${ext}`

    const fileName = name
        ? (() => {
            const cleanName = name
                .replace(/["'\\/:*?"<>|]/g, '')
                .replace(/[\u200B\u00A0\u3000\s]/g, '')
                .replace(/。/g, '.')
                .replace(/^_+/, '')

            const pureFileName = cleanName.lastIndexOf('.') > -1
                ? cleanName.substring(0, cleanName.lastIndexOf('.'))
                : cleanName

            return `${pureFileName}${targetSuffix}`
        })()
        : `${new Date().getTime()}${targetSuffix}`
    try {
        if (window.navigator && window.navigator.msSaveOrOpenBlob) {
            window.navigator.msSaveOrOpenBlob(blob, fileName)
        } else {
            const elink = document.createElement('a')
            elink.style.display = 'none'
            elink.href = URL.createObjectURL(blob)
            elink.download = fileName
            document.body.appendChild(elink)
            elink.click()

            document.body.removeChild(elink)
            URL.revokeObjectURL(elink.href) // 释放创建的URL
        }
    } catch (error) {
        console.error('文件下载失败：', error)
        alert(`下载失败：${error.message}`)
    }
}

export function downloadFileByUrl(url, fileName = '') {
    // 从 URL 中提取文件名（如果未提供）
    const extractFileName = (url) => {
        try {
            const urlObj = new URL(url)
            const pathname = urlObj.pathname
            const name = pathname.substring(pathname.lastIndexOf('/') + 1)
            return decodeURIComponent(name) || 'download'
        } catch {
            return 'download'
        }
    }

    const name = fileName || extractFileName(url)

    // 使用 fetch 获取文件流
    fetch(url, {
        method: 'GET',
        mode: 'cors', // 启用 CORS
        credentials: 'include' // 如果需要携带 cookies
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return response.blob()
        })
        .then(blob => {
        // 创建 blob URL
            const blobUrl = window.URL.createObjectURL(blob)

            // 创建下载链接
            const elink = document.createElement('a')
            elink.style.display = 'none'
            elink.href = blobUrl
            elink.download = name

            document.body.appendChild(elink)
            elink.click()

            // 清理
            setTimeout(() => {
                document.body.removeChild(elink)
                window.URL.revokeObjectURL(blobUrl) // 释放内存
            }, 100)
        })
        .catch(error => {
            console.error('下载失败:', error)
            // 降级处理：尝试使用原来的方式
            fallbackDownload(url, name)
        })
}

// 降级下载方法
function fallbackDownload(url, fileName) {
    const elink = document.createElement('a')
    elink.style.display = 'none'
    elink.href = url
    elink.download = fileName
    elink.target = '_blank'

    document.body.appendChild(elink)
    elink.click()
    document.body.removeChild(elink)
}
