import permission from './permission'
import debounce from './debounce'
import copy from './copy'
import inputNumber from './input-number'

const directives = { permission, debounce, copy, inputNumber }

/**
 * 注册所有指令
 * @param {Vue} Vue
 */
export default {
    install(Vue) {
        Object.keys(directives).forEach((key) => {
            Vue.directive(key, directives[key])
        })
    }
}
