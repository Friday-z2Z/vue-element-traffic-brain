import Vue from 'vue'
import Vuex from 'vuex'
import getters from './getters'
import createPersistedState from 'vuex-persistedstate'
import { key } from '@/config'

Vue.use(Vuex)

// https://webpack.js.org/guides/dependency-management/#requirecontext
const modulesFiles = require.context('./modules', true, /\.js$/)

// you do not need `import app from './modules/app'`
// it will auto require all vuex module from modules file
const modules = modulesFiles.keys().reduce((modules, modulePath) => {
    // set './app.js' => 'app'
    const moduleName = modulePath.replace(/^\.\/(.*)\.\w+$/, '$1')
    const value = modulesFiles(modulePath)
    modules[moduleName] = value.default
    return modules
}, {})

// vuex-persistedstate 只在 mutation 时落盘：大屏是展示型页面，没有交互就不会产生任何
// mutation，本地也就一直没有 settings 快照。这里在 store 创建后补一次初始快照（仅在为空时）。
const seedPersistedState = store => {
    try {
        if (window.localStorage.getItem(key)) return
        window.localStorage.setItem(key, JSON.stringify({ settings: store.state.settings }))
    } catch (e) {
        // 隐私模式 / 存储被禁用时忽略，不影响页面运行
    }
}

const store = new Vuex.Store({
    modules,
    getters,
    plugins: [
        createPersistedState({
            key,
            storage: window.localStorage, // or window.sessionStorage
            paths: ['settings'] // specify which state properties to persist
        }),
        seedPersistedState
    ]
})

export default store
