import inputNumber from './input-number'

const install = function(Vue) {
    Vue.directive('permission', inputNumber)
}

if (window.Vue) {
    window['inputNumber'] = inputNumber
    Vue.use(install); // eslint-disable-line
}

inputNumber.install = install
export default inputNumber
