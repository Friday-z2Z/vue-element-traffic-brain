import axios from 'axios'
import Router from '@/router'
import { Message, MessageBox, Loading } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'
import { tansParams, blobValidate } from '@/utils/ruoyi'
import errorCode from '@/utils/errorCode'
const CancelToken = axios.CancelToken
import { saveAs } from 'file-saver'

let downloadLoadingInstance

// create an axios instance
const service = axios.create({
    baseURL: process.env.VUE_APP_BASE_URL, // process.env.VUE_APP_BASE_API, // url = base url + request url
    // withCredentials: true, // send cookies when cross-domain requests
    timeout: 30000 // request timeout
})

let logouted = false
const logoutCode = [40100, 40101, 40102, 40300, 40301]

// request interceptor
service.interceptors.request.use(
    (config) => {
        // do something before request is sent

        if (getToken()) {
            // let each request carry token
            // ['X-Token'] is a custom headers key
            // please modify it according to the actual situation
            config.headers['token'] = getToken()

            // -------------------
            // 以exportLaneQueueList该接口为例
            // exportLaneQueueList(data, { requestName: 'cancelRequestName', vm: this })
            // { requestName: 'cancelRequestName', vm: this } 需要在定义exportLaneQueueList该接口的地方添加
            // 取消该接口的名字叫cancelRequestName 自己语义化定义
            // 在需要的地方调用this.cancelRequestName() 即可取消该接口 无参情况拦截器不会抛出错误提示 this.cancelRequestName('自定义内容 哎呀 出错了') 拦截器抛出对应的错误

            config.cancelToken = new CancelToken((c) => {
                const { requestConfig } = config
                requestConfig
                    ? (requestConfig.vm[requestConfig.requestName] = c)
                    : null
            })
        }
        return config
    },
    (error) => {
        // do something with request error
        return Promise.reject(error)
    }
)

// response interceptor
service.interceptors.response.use(
    /**
	 * If you want to get http information such as headers or status
	 * Please return  response => response
	 */

    /**
	 * Determine the request status by custom code
	 * Here is just an example
	 * You can also judge the status by HTTP Status Code
	 */
    (response) => {
        if (response.config.responseType === 'blob') {
            if (response.data.type === 'application/json') {
                const reader = new FileReader()
                reader.readAsText(response.data, 'utf-8')
                const _response = (reader.onload = function() {
                    const _res = JSON.parse(reader.result)
                    Message({
                        message: _res.msg || '系统错误',
                        type: 'error',
                        duration: 3 * 1000
                    })
                    return _res
                })
                return Promise.reject(new Error(_response.msg || 'Error'))
            }
            return response
        }
        const res = response.data

        // if the custom code is not 0, it is judged as an error.
        if (
            res.code !== 0 &&
			res.code !== '200' &&
			res.code !== 200 &&
			res.code !== undefined
        ) {
            !response.config.silent &&
                !logoutCode.includes(res.code) &&
                Message({
                    message: res.msg || 'Error',
                    type: 'error',
                    duration: 5 * 1000
                })

            if (logoutCode.includes(res.code) && !logouted && getToken()) {
                logouted = true
                // to re-login
                MessageBox.confirm(
                    '你已登出, 你可以取消停留在此页面或者重新登录',
                    '确认退出',
                    {
                        confirmButtonText: '重新登录',
                        cancelButtonText: '取消',
                        type: 'warning'
                    }
                )
                    .then(() => {
                        store.dispatch('user/resetToken').then(() => {
                            Router.push('/login')
                        })
                    })
                    .finally(() => {
                        logouted = false
                    })
            }
            return Promise.reject(new Error(res.message || res.msg || 'Error'))
        } else {
            return res
        }
    },
    (error) => {
        const response = error.response || {}
        const message = (response.data && response.data.msg) || error.message
        !(error.config && error.config.silent) && message &&
            Message({
                message: message || error.msg || '系统错误',
                type: 'error',
                duration: 3 * 1000
            })
        return Promise.reject(error)
    }
)

// 通用下载方法
export function download(url, params, filename, config) {
    downloadLoadingInstance = Loading.service({
        text: '正在下载数据，请稍候',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
    })
    return service
        .post(url, params, {
            transformRequest: [
                (params) => {
                    return tansParams(params)
                }
            ],
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            responseType: 'blob',
            ...config
        })
        .then(async(data) => {
            const isBlob = blobValidate(data)
            if (isBlob) {
                const blob = new Blob([data])
                saveAs(blob, filename)
            } else {
                const resText = await data.text()
                const rspObj = JSON.parse(resText)
                const errMsg =
					errorCode[rspObj.code] ||
					rspObj.msg ||
					errorCode['default']
                Message.error(errMsg)
            }
            downloadLoadingInstance.close()
        })
        .catch((r) => {
            console.error(r)
            Message.error('下载文件出现错误，请联系管理员！')
            downloadLoadingInstance.close()
        })
}

export default service
