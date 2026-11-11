import Cookies from 'js-cookie'

const localVuex = localStorage.getItem('vuex')
const localStorageVueXApp = localVuex ? JSON.parse(localVuex)?.app : {}

const getDefaultState = () => {
    return {
        menuCollapse: {
            state: false,
            width: 0
        },
        size: Cookies.get('size') || 'medium',
        updateTime: '',
        isFullscreen: false
    }
}

const state = getDefaultState()

const mutations = {
    RESET_STATE: (state) => {
        Object.assign(state, getDefaultState())
    },
    TOGGLE_MENU: (state, obj) => {
        state.menuCollapse = obj
    },
    SET_SIZE: (state, size) => {
        state.size = size
        Cookies.set('size', size)
    },
    SET_UPDATE_TIME: (state, updateTime) => {
        state.updateTime = updateTime
    },
    SET_FULLSCREEN: (state, status) => {
        state.isFullscreen = status
    }
}

const actions = {
    resetState({ commit }) {
        commit('RESET_STATE')
    },
    toggleMenu({ commit }, obj) {
        commit('TOGGLE_MENU', obj)
    },
    setSize({ commit }, size) {
        commit('SET_SIZE', size)
    },
    queryUpdateTime({ commit }) {
        fetch('/updateTime.json')
            .then((response) => response.json())
            .then((data) => {
                const { updateTime } = data
                commit('SET_UPDATE_TIME', updateTime)
            })
    },
    setFullScreen({ commit }, version) {
        commit('SET_FULLSCREEN', version)
    }
}

export default {
    namespaced: true,
    state,
    mutations,
    actions
}
