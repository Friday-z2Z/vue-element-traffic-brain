import { MessageBox } from 'element-ui'

const DEFAULT_OPTIONS = {
    versionUrl: `${process.env.BASE_URL}updateTime.json`,
    storageKey: 'provincial-service-area-version',
    interval: 5 * 60 * 1000,
    immediate: true,
    title: '版本更新',
    message: '系统已发布新版本，请刷新页面获取最新内容',
    confirmButtonText: '立即刷新'
}

function fetchVersion(url) {
    return fetch(`${url}?_t=${Date.now()}`, { cache: 'no-cache' })
        .then((res) => {
            if (!res.ok) throw new Error('fetch version failed')
            return res.json()
        })
        .then((data) => data.updateTime || JSON.stringify(data))
        .catch(() => null)
}

function showUpdateDialog(options, onConfirm) {
    MessageBox.confirm(options.message, options.title, {
        confirmButtonText: options.confirmButtonText,
        showCancelButton: false,
        showClose: false,
        type: 'warning',
        closeOnClickModal: false,
        closeOnPressEscape: false
    })
        .then(() => onConfirm())
        .catch(() => {})
}

export function startVersionCheck(customOptions = {}) {
    const options = { ...DEFAULT_OPTIONS, ...customOptions }
    let cachedVersion = localStorage.getItem(options.storageKey)

    function check() {
        fetchVersion(options.versionUrl).then((newVersion) => {
            if (!newVersion) return
            if (!cachedVersion) {
                cachedVersion = newVersion
                localStorage.setItem(options.storageKey, newVersion)
                return
            }
            if (cachedVersion !== newVersion) {
                showUpdateDialog(options, () => {
                    cachedVersion = newVersion
                    localStorage.setItem(options.storageKey, newVersion)

                    const cleanUrl = window.location.href.split('?')[0]
                    window.history.replaceState(null, '', cleanUrl)
                    window.location.reload()
                })
            }
        })
    }

    if (options.immediate) check()

    const timer = setInterval(check, options.interval)

    const handleVisibility = () => {
        if (document.visibilityState === 'visible') check()
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
        clearInterval(timer)
        document.removeEventListener('visibilitychange', handleVisibility)
    }
}
