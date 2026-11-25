import variables from '@/styles/element-variables.scss'
import defaultSettings from '@/settings'
import { key } from '@/config'

const { themeMode, tagsView, menuSubject, breadcrumbView, openCache, acceptanceMode } = defaultSettings
const localVuex = localStorage.getItem(key)
const localStorageVueXSettings = localVuex ? JSON.parse(localVuex)?.settings : {}

const state = {
    theme: variables.theme,
    themeMode: localStorageVueXSettings?.themeMode || themeMode,
    tagsView: localStorageVueXSettings?.tagsView || tagsView,
    openCache: localStorageVueXSettings?.openCache || openCache,
    menuSubject: localStorageVueXSettings?.menuSubject || menuSubject,
    breadcrumbView: localStorageVueXSettings?.breadcrumbView || breadcrumbView,
    // 验收模式：用 ?? 兜底，避免持久化的 false 被 || 覆盖回默认 true
    acceptanceMode: localStorageVueXSettings?.acceptanceMode ?? (acceptanceMode !== false)
}

const mutations = {
    CHANGE_SETTING: (state, { key, value }) => {
    // eslint-disable-next-line no-prototype-builtins
        if (state.hasOwnProperty(key)) {
            state[key] = value
        }
    }
}

const actions = {
    changeSetting({ commit }, data) {
        commit('CHANGE_SETTING', data)
    }
}

export default {
    namespaced: true,
    state,
    mutations,
    actions
}

