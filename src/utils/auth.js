import Cookies from 'js-cookie'
import { key } from '@/config'

const TokenKey = process.env.NODE_ENV + '-' + key

export function getToken() {
    return Cookies.get(TokenKey)
}

export function setToken(token) {
    return Cookies.set(TokenKey, token)
}

export function removeToken() {
    return Cookies.remove(TokenKey)
}
