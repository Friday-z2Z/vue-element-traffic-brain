import PATH from 'path'

/**
 * 防抖函数
 * @param {Function} func 需要防抖的函数
 * @param {Number} wait 等待时间
 * @param {Boolean} immediate 是否立即执行
 * @returns {Function} 防抖后的函数
 */
export function debounce(func, wait, immediate) {
    let timeout, args, context, timestamp, result

    const later = function() {
    // 据上一次触发时间间隔
        const last = +new Date() - timestamp

        // 上次被包装函数被调用时间间隔 last 小于设定时间间隔 wait
        if (last < wait && last > 0) {
            timeout = setTimeout(later, wait - last)
        } else {
            timeout = null
            // 如果设定为immediate===true，因为开始边界已经调用过了此处无需调用
            if (!immediate) {
                result = func.apply(context, args)
                if (!timeout) context = args = null
            }
        }
    }

    return function(...args) {
        context = this
        timestamp = +new Date()
        const callNow = immediate && !timeout
        // 如果延时不存在，重新设定延时
        if (!timeout) timeout = setTimeout(later, wait)
        if (callNow) {
            result = func.apply(context, args)
            context = args = null
        }

        return result
    }
}

/**
 * 扁平化树结构
 * @param {Array} tree 树结构
 * @param {String} key 子节点键名
 * @param {Array} nodes 结果数组
 * @returns {Array} 扁平化后的数组
 */
export function flatten(tree = [], key = 'children', nodes = []) {
    for (const item of tree) {
        const { children, ...rest } = item
        nodes.push(rest)
        if (item[key]) {
            flatten(item.children, key, nodes)
        }
    }
    return nodes
}

/**
 * 根据自定义过滤函数查找节点或根节点
 * @param {Array} tree 树结构
 * @param {Function} filterFn 自定义过滤函数
 * @param {Boolean} returnRoot 是否返回根节点
 * @returns {Object} 节点或根节点
 */
export function findNodeOrRootByCustomFilter(tree, filterFn, returnRoot = false) {
    let result = null

    function traverse(node, parent) {
        if (filterFn(node)) {
            result = returnRoot ? parent : node
            return true
        }
        if (node.children) {
            for (const child of node.children) {
                if (traverse(child, parent || node)) {
                    return true
                }
            }
        }
        return false
    }

    for (const node of tree) {
        if (traverse(node, null)) {
            return result || node // 如果result为null，说明目标节点是根节点
        }
    }
    return null // 如果没有找到目标节点
}

/**
 * 补全路径 path以/index 结尾
 * @param {String} path 路径
 * @returns {String} 补全后的路径
 */
export function completePath(path) {
    if (path.endsWith('/index')) {
        return PATH.resolve(path)
    }
    return PATH.resolve(`${path}/index`)
}

export function parseJson(jsonObj, key, value) {
    // 循环所有键
    for (const v in jsonObj) {
        const element = jsonObj[v]
        // 1.判断是对象或者数组
        if (typeof (element) === 'object') {
            const result = parseJson(element, key, value)
            if (result) return result
        } else {
            if (v === key) {
                if (element === value || (!value && element)) return jsonObj || {}
            }
        }
    }
}

export function matchOrigin(url, index = 0) {
    const reg = /^https?:\/\/([^\/]+)/i // 正则表达式，用于匹配域名
    const match = url.match(reg)
    return match ? match[index] : ''
}

export function queryProxyOrigin(index = 0) {
    return (process.env.NODE_ENV === 'development' ? matchOrigin(process.env.VUE_APP_BASE_API, index) : '') + process.env.VUE_APP_BASE_URL
}

/**
 * 将后端返回的文件地址补全为可访问的绝对地址。
 * 上传/下载接口均基于 queryProxyOrigin() 拼接，后端 fileUrl 通常为相对路径，
 * 直接用于 <audio>/<img> 的 src 时无法访问，需要补全代理源。
 * @param {String} url 文件地址（相对路径或已是绝对地址）
 * @returns {String}
 */
export function normalizeResUrl(url) {
    if (!url) return ''
    // 已是绝对地址（含协议）或协议相对地址，原样返回
    if (/^(https?:)?\/\//i.test(url)) return url
    const base = queryProxyOrigin()
    return base + (url.startsWith('/') ? '' : '/') + url
}

/**
 * 获取百分比
 * @param {Array} valueList 数组
 * @param {Number} idx 索引
 * @param {Number} precision 精度
 * @returns {Number} 百分比
 */
export function getPercentValue(valueList = [], idx, precision) {
    // 判断是否为空
    if (!valueList[idx]) {
        return 0
    }
    // 求和
    const sum = valueList.reduce(function(acc, val) {
        return acc + (isNaN(val) ? 0 : Number(val))
    }, 0)

    if (sum === 0) {
        return 0
    }
    // 10的2次幂是100，用于计算精度。
    const digits = Math.pow(10, precision)
    // 扩大比例100，
    const votesPerQuota = valueList.map(function(val) {
        return (isNaN(val) ? 0 : val) / sum * digits * 100
    })
    // 总数，扩大比例意味的总数要扩大
    const targetSeats = digits * 100
    // 再向下取值，组成数组
    const seats = votesPerQuota.map(function(votes) {
        return Math.floor(votes)
    })
    // 再新计算合计，用于判断与总数量是否相同，相同则占比会100%
    let currentSum = seats.reduce(function(acc, val) {
        return acc + val
    }, 0)
    // 余数部分的数组：原先数组减去向下取值的数组，得到余数部分的数组
    const remainder = votesPerQuota.map(function(votes, idx) {
        return votes - seats[idx]
    })
    // 给最大最大的余额加1，凑个占比100%；
    while (currentSum < targetSeats) {
        //  找到下一个最大的余额，给其加1
        let max = Number.NEGATIVE_INFINITY
        let maxId = null
        for (let i = 0, len = remainder.length; i < len; ++i) {
            if (remainder[i] > max) {
                max = remainder[i]
                maxId = i
            }
        }
        // 对最大项余额加1
        ++seats[maxId]
        // 已经增加最大余数加1，则下次判断就可以不需要再判断这个余额数。
        remainder[maxId] = 0
        // 总的也要加1，为了判断是否总数是否相同，跳出循环。
        ++currentSum
    }
    // 这时候的seats就会总数占比会100%
    return seats[idx] / digits
}

/**
 * 在范围内获取随机数
 * @param {Number} min
 * @param {Number} max
 * @returns Number
 */
export function getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min
}
/**
 *
 * @param {*} data 筛选的数组
 * @param {*} generateKey 自定义筛选条件
 * @returns 筛选结果
 */
export function groupBy(data = [], generateKey) {
    if (typeof generateKey === 'string') {
        const propName = generateKey
        generateKey = (item) => item[propName]
    }
    const result = {}
    for (const item of data) {
        const key = generateKey(item)
        if (!result[key]) {
            result[key] = []
        }
        result[key].push(item)
    }
    return result
}

/**
 * 数字格式化函数：添加千分位，指定小数精度
 * 规则：
 * 1. 0/'0'/0.00/null/undefined/空字符串 → 返回 '-'
 * 2. 有效数字（数字/数字字符串）→ 格式化（千分位+指定精度）
 * 3. 非数字内容（中文、特殊符号、4.1/1等）→ 原样返回
 * @param {number|string} number - 待格式化的内容
 * @param {number} precision - 小数保留精度（可选，非负整数）
 * @returns {string} 处理后的字符串
 */
export function formatNumber(number, precision) {
    // 1. 空值处理：null/undefined/空字符串返回'-'
    if (number === null || number === undefined || number === '') {
        return '-'
    }

    // 统一转为字符串并去除首尾空格（兼容 ' 0 ' ' 123 ' 等场景）
    const inputStr = String(number).trim()

    // 2. 0值判断：纯0（包括0.00、000等）返回'-'
    const normalizedNum = Number(inputStr)
    if (!isNaN(normalizedNum) && normalizedNum === 0) {
        return '-'
    }

    // 3. 判断是否为「有效数字格式」（仅允许数字、单个小数点、负号开头）
    // 正则说明：匹配 负号(可选) + 数字 + 小数点(可选) + 数字(可选)，且无其他字符
    const validNumberRegex = /^-?\d+(\.\d+)?$/
    if (!validNumberRegex.test(inputStr)) {
        // 非有效数字格式（中文、特殊符号、4.1/1等）→ 原样返回
        return inputStr
    }

    // 4. 精度校验：确保precision是合法的非负整数
    let validPrecision
    if (precision !== undefined) {
        const p = Number(precision)
        validPrecision = isNaN(p) || p < 0 || !Number.isInteger(p) ? 0 : p
    }

    // 5. 小数精度处理（仅对有效数字执行）
    const num = Number(inputStr)
    const fixedNumber = validPrecision !== undefined
        ? num.toFixed(validPrecision)
        : inputStr

    // 6. 分离整数和小数部分
    const parts = fixedNumber.split('.')
    const integerPart = parts[0] || ''
    const decimalPart = parts[1] || ''

    // 7. 整数部分添加千分位（兼容负数场景）
    const formattedInteger = integerPart.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,')

    // 8. 拼接结果
    return decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger
}

/**
 * 获取文件名的后缀（扩展名）
 * @param {String} filename 文件名/文件路径（如：test.txt、dist/index.js、image.png?v=123、无后缀文件）
 * @returns {String} 文件后缀（小写，无点；无后缀返回空字符串）
 */
export function getFileExtension(filename) {
    if (typeof filename !== 'string') {
        console.warn('文件名必须是字符串类型')
        return ''
    }

    // 1. 去除路径、参数、哈希（处理带路径/带参数的情况，如：/static/file.pdf?a=1 或 C:\doc\test.zip#hash）
    const pureFilename = filename
        .split(/[\\/]/) // 拆分路径（兼容windows\和linux/）
        .pop() // 取最后一段（纯文件名）
        .split(/[?#]/) // 去除参数/哈希
        .shift() // 取?/#前的纯文件名

    // 2. 拆分文件名和后缀（处理多后缀如 .tar.gz）
    const dotIndex = pureFilename.lastIndexOf('.')
    if (dotIndex === -1 || dotIndex === 0) { // 无后缀（如 readme）或以点开头（如 .gitignore）
        return ''
    }

    // 3. 返回小写后缀（统一格式）
    return pureFilename.slice(dotIndex + 1).toLowerCase()
}
