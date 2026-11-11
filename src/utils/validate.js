/**
 * @param {string} path
 * @returns {Boolean}
 */
export function isExternal(path) {
    return /^(https?:|mailto:|tel:)/.test(path)
}

// 邮箱校验
export function isEmail(string) {
    return /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(
        string
    )
}

// 手机号校验
export function isMobile(string) {
    return /^(?:(?:\+|00)86)?1(?:(?:3[\d])|(?:4[5-79])|(?:5[0-35-9])|(?:6[5-7])|(?:7[0-8])|(?:8[\d])|(?:9[1589]))\d{8}$/.test(
        string
    )
}

// IP校验 + 端口
export function isIpPort(string) {
    return /^((ht|f)tps?:\/\/)?[\w-]+(\.[\w-]+)+:\d{1,5}\/?$/.test(
        string
    )
}

// IP校验
export function isIp(string) {
    return /^((2((5[0-5])|([0-4]\d)))|([0-1]?\d{1,2}))(\.((2((5[0-5])|([0-4]\d)))|([0-1]?\d{1,2}))){3}$/.test(
        string
    )
}

// 数字
export function isNumber(string) {
    return /^\d+$/.test(string)
}

// 强密码
export function strongPassword(string) {
    // 至少8位，包含一个大写字母、小写字母、数字、特殊字符
    return /^\S*(?=\S{8,})(?=\S*\d)(?=\S*[A-Z])(?=\S*[a-z])(?=\S*[!@#$%^&*?.])\S*$/.test(string)
}

// http/https URL 校验（用于推送地址）
export function isHttpUrl(string) {
    return /^https?:\/\/[^\s]+$/i.test(string)
}

// 时钟同步地址校验：支持 http/https 协议，以及以 ntp 开头的地址（如 ntp://... 或 ntp.xxx.com）
export function isClockSyncUrl(string) {
    return /^(https?:\/\/|ntp)[^\s]+$/i.test(string)
}
