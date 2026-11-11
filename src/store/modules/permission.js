import { getPermissions } from '@/api/user'
import { flatten, completePath } from '@/utils/index'

const getDefaultState = () => {
    return {
        originMenu: [],
        routes: [],
        permissions: []
    }
}

const state = getDefaultState()

const mutations = {
    RESET_STATE: (state) => {
        Object.assign(state, getDefaultState())
    },
    SET_ROUTES: (state, { menu, flatMenu }) => {
        state.originMenu = menu
        state.routes = flatMenu
    },
    SET_PERMISSIONS: (state, permissions) => {
        state.permissions = permissions
    }
}

const actions = {
    resetState({ commit }) {
        commit('RESET_STATE')
    },
    generateRoutes({ commit }, menu) {
        return new Promise(resolve => {
            const flatMenu = flatten(menu).filter(it => it.url).map(it => {
                return {
                    ...it,
                    path: completePath(it.url),
                    meta: {
                        title: it.name,
                        id: it.id
                    }
                }
            })
            commit('SET_ROUTES', { menu, flatMenu })
            resolve()
        })
    },
    getPermissions({ commit, state }) {
        return new Promise((resolve, reject) => {
            getPermissions().then(response => {
                const { data = [] } = response
                commit('SET_PERMISSIONS', data)
                resolve(data)
            }).catch(error => {
                reject(error)
            })
        })
    }
}

export default {
    namespaced: true,
    state,
    mutations,
    actions
}
