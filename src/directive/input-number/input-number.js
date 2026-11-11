const inputNumber = {
    bind: (el, binding, vnode) => {
        // 定位输入框
        const input = el.tagName === 'INPUT' ? el : el.querySelector('input') || vnode.elm.children[0]

        if (!input) {
            console.warn('inputNumber directive: No input element found')
            return
        }

        let inputLocking = false

        // 修复事件名拼写错误
        input.addEventListener('compositionstart', () => {
            inputLocking = true
        })

        input.addEventListener('compositionend', () => {
            inputLocking = false
            // 使用 setTimeout 确保在 compositionend 之后处理
            setTimeout(() => {
                handleInput(input, binding, vnode)
            }, 0)
        })

        input.addEventListener('input', (e) => {
            if (inputLocking) {
                return
            }
            handleInput(input, binding, vnode)
        })

        // 添加 blur 事件处理，确保在失去焦点时也进行格式化
        input.addEventListener('blur', () => {
            handleInput(input, binding, vnode, true)
        })
    }
}

// 提取处理逻辑到单独函数
function handleInput(input, binding, vnode, isBlur = false) {
    const oldValue = input.value
    let newValue = input.value

    if (binding.modifiers.float) {
        // 处理浮点数
        newValue = formatFloat(newValue, binding.value)
    } else {
        // 处理整数
        newValue = formatInteger(newValue)
    }

    // 判断是否需要更新
    if (newValue !== oldValue) {
        input.value = newValue

        // 触发 input 事件更新 v-model
        const event = new Event('input', { bubbles: true, cancelable: true })
        input.dispatchEvent(event)

        // 对于 blur 事件，额外触发 change 事件
        if (isBlur) {
            const changeEvent = new Event('change', { bubbles: true, cancelable: true })
            input.dispatchEvent(changeEvent)
        }
    }
}

function formatFloat(value, decimalPlaces) {
    if (value === '' || value === null || value === undefined) return ''

    let newValue = value.toString()

    // 清除数字和 '.' 以外的字符
    newValue = newValue.replace(/[^\d.]/g, '')

    // 只保留第一个 '.'，清除多余的
    newValue = newValue.replace(/\.{2,}/g, '.')

    // 第一个字符如果是 '.'，补充前缀 0
    newValue = newValue.replace(/^\./g, '0.')

    // 0 开头的只有保留第一个 0，清除多余的
    newValue = newValue.replace(/^0{2,}/g, '0')

    // 两位数以上不能 0 开头（除了 0.xxx）
    if (/^0\d+/.test(newValue) && !newValue.includes('.')) {
        newValue = newValue.slice(1)
    }

    // 保证 '.' 只出现一次
    const parts = newValue.split('.')
    if (parts.length > 2) {
        newValue = parts[0] + '.' + parts.slice(1).join('')
    }

    // 保留几位小数
    if (typeof decimalPlaces !== 'undefined') {
        let pointKeep = parseInt(decimalPlaces)
        if (isNaN(pointKeep) || pointKeep < 0) {
            pointKeep = 0
        }

        const parts = newValue.split('.')
        if (parts.length === 2) {
            if (pointKeep === 0) {
                // 不需要小数点
                newValue = parts[0]
            } else {
                // 限制小数位数
                parts[1] = parts[1].substring(0, pointKeep)
                newValue = parts[0] + '.' + parts[1]
            }
        }
    }

    return newValue
}

function formatInteger(value) {
    if (value === '' || value === null || value === undefined) return ''

    let newValue = value.toString()
    // 只保留数字
    newValue = newValue.replace(/[^\d]/g, '')

    // 移除前导零（除非就是 0）
    if (newValue.length > 1 && newValue.startsWith('0')) {
        newValue = newValue.replace(/^0+/, '')
        if (newValue === '') newValue = '0'
    }

    return newValue
}

export default inputNumber
