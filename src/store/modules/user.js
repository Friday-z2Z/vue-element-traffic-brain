import { login, logout, getInfo, getMenu } from '@/api/user'
import { setToken, removeToken } from '@/utils/auth'
import { resetRouter } from '@/router'

const getDefaultState = () => {
    return {
        userInfo: {},
        menu: []
    }
}

const state = getDefaultState()

const mutations = {
    RESET_STATE: (state) => {
        Object.assign(state, getDefaultState())
    },
    SET_ROLES: (state, roles) => {
        state.roles = roles
    },
    SET_USERINFO: (state, userInfo) => {
        state.userInfo = userInfo
    },
    SET_MENU: (state, menu) => {
        state.menu = menu
    }
}

const actions = {
    // user login
    login({ commit }, userInfo) {
        const { username, password } = userInfo
        return new Promise((resolve, reject) => {
            login({ username: username.trim(), password: password })
                .then((response) => {
                    const { data } = response
                    setToken(data.token)
                    resolve()
                })
                .catch((error) => {
                    reject(error)
                })
        })
    },

    // get user info
    getInfo({ commit, state }) {
        return new Promise((resolve, reject) => {
            getInfo()
                .then((response) => {
                    const { data: userInfo } = response
                    commit('SET_USERINFO', userInfo)
                    resolve(userInfo)
                })
                .catch((error) => {
                    reject(error)
                })
        })
    },

    // user logout
    logout({ commit, state, dispatch }) {
        return new Promise((resolve, reject) => {
            logout(state.token)
                .then(() => {
                    dispatch('resetToken')

                    resolve()
                })
                .catch((error) => {
                    reject(error)
                })
        })
    },
    getMenu({ commit, state, dispatch }) {
        return new Promise((resolve, reject) => {
            getMenu()
                .then((response) => {
                    const { data = [] } = response
                    const menu = data
                    commit('SET_MENU', menu)
                    resolve(menu)
                })
                .catch((error) => {
                    reject(error)
                })
        })
    },

    // remove token
    resetToken({ commit, dispatch }) {
        return new Promise((resolve) => {
            dispatch('app/resetState', null, { root: true })
            dispatch('tagsView/resetState', null, { root: true })
            dispatch('permission/resetState', null, { root: true })
            commit('RESET_STATE')
            removeToken()
            resetRouter()
            resolve()
        })
    }
}

export default {
    namespaced: true,
    state,
    mutations,
    actions
}
