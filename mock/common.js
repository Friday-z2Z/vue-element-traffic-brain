const BASE_URL = process.env.VUE_APP_BASE_URL
import Mock from './mock'

Mock.mock(BASE_URL + '/version', 'get', () => {
    return Mock.mock({
        code: '200',
        data: {
            version: '1.0.0'
        }
    })
})
