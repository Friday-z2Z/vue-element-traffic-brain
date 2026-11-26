import Vue from 'vue'

import Cookies from 'js-cookie'
import '@/utils/browser_patch'

import 'normalize.css/normalize.css' // a modern alternative to CSS resets

// import XsyComponents from 'xsy-components'
// import 'xsy-components/dist/xsy-components.css'
// Vue.use(XsyComponents)

// mock 只在开发环境引入（mockjs 会拦截 XHR 且约 110KB，生产包不应包含）
if (process.env.NODE_ENV === 'development') {
    require('../mock')
}

// 字典标签组件
import DictTag from '@/components/DictTag'
Vue.component('DictTag', DictTag)
// 页面标题组件（左侧 icon + 右侧标题，支持插槽自定义）
import PageHeader from '@/components/PageHeader'
Vue.component('PageHeader', PageHeader)
// 字典数据组件
import DictData from '@/components/DictData'
DictData.install()

import Element from 'element-ui'
import '@/styles/theme/index.scss'
import '@/styles/index.scss'
import '@/styles/theme/lib/index.color.css'

import Waves from 'vue-waves-effect'
import '@/styles/vue-waves-effect.css'
Vue.use(Waves)

import VueEllipseProgress from 'vue-ellipse-progress'
Vue.use(VueEllipseProgress)

import App from './App'
import store from './store'
import router from './router'
import echarts from '@/echarts'
import * as utils from '@/utils'
import ElementResizeDetectorMaker from 'element-resize-detector'
import plugins from './plugins' // plugins
Vue.use(plugins)
import { download } from '@/utils/request'
import { WebSocketManager } from '@/utils/socket.js'
import { startVersionCheck } from '@/utils/version-check'

import {
    parseTime,
    resetForm,
    addDateRange,
    selectDictLabel,
    selectDictLabels,
    handleTree
} from '@/utils/ruoyi'
Vue.prototype.parseTime = parseTime
Vue.prototype.resetForm = resetForm
Vue.prototype.addDateRange = addDateRange
Vue.prototype.selectDictLabel = selectDictLabel
Vue.prototype.selectDictLabels = selectDictLabels
Vue.prototype.handleTree = handleTree
Vue.prototype.download = download

import './icons' // icon
import './permission' // permission control

require('@/assets/echarts-theme/purple-light.js')
require('@/assets/echarts-theme/purple-dark.js')

import directive from '@/directive'
Vue.use(directive)

import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
dayjs.locale('zh-cn')
Object.defineProperty(Vue.prototype, '$dayjs', {
    value: dayjs
})

Vue.use(Element, {
    size: Cookies.get('size') || 'medium' // set element-ui default size
    // locale: enLang // 如果使用中文，无需设置，请删除
})

import * as filters from './filters' // global filters
// register global utility filters
Object.keys(filters).forEach((key) => {
    Vue.filter(key, filters[key])
})

Vue.prototype.$EventBus = new Vue()
Vue.prototype.$Echarts = echarts
Vue.prototype.$Erd = ElementResizeDetectorMaker()
Vue.prototype.$utils = utils
// 使用的socket
Vue.prototype.$WebSocketManager = WebSocketManager

// 全局注入 pageTitle：根据当前路由从菜单数据派生页面标题
import pageTitleMixin from '@/mixins/page-title'
Vue.mixin(pageTitleMixin)

Vue.config.productionTip = false

if (process.env.NODE_ENV !== 'development') {
    if (window) {
        console.log = function() {}
    }
}

// 启动版本更新检测
startVersionCheck()

new Vue({
    el: '#app',
    router,
    store,
    render: (h) => h(App)
})
