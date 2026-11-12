// 天地图 JS API 4.0 加载器（带项目密钥）
// 文档：http://lbs.tianditu.gov.cn/api/js4.0/guide.html
const TDT_KEY = 'ccbf2f48733330d7620ee9369e71f7ba'

let tdtPromise = null

/**
 * 动态加载天地图 JS API（仅加载一次），返回 window.T
 * @returns {Promise<object>} Tianditu 全局对象 T
 */
export function loadTianditu() {
    if (window.T && window.T.Map) {
        return Promise.resolve(window.T)
    }
    if (tdtPromise) {
        return tdtPromise
    }
    tdtPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.type = 'text/javascript'
        script.src = `https://api.tianditu.gov.cn/api?v=4.0&tk=${TDT_KEY}`
        script.onload = () => {
            if (window.T && window.T.Map) {
                resolve(window.T)
            } else {
                tdtPromise = null
                reject(new Error('天地图 API 已加载，但 T.Map 不可用'))
            }
        }
        script.onerror = () => {
            tdtPromise = null
            reject(new Error('天地图 API 加载失败，请检查网络或密钥'))
        }
        document.head.appendChild(script)
    })
    return tdtPromise
}

export { TDT_KEY }
