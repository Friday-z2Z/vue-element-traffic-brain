import Mock from './mock'
const BASE_URL = process.env.VUE_APP_BASE_URL

Mock.mock(BASE_URL + '/login', 'post', (options) => {
    const body = JSON.parse(options.body)
    if (body.username === 'admin' && body.password === '123456') {
        return Mock.mock({
            code: '200',
            data: {
                token: '@guid'
            }
        })
    } else {
        return {
            code: '401',
            msg: '账号或密码错误'
        }
    }
})

Mock.mock(BASE_URL + '/logout', 'post', () => {
    return Mock.mock({
        code: '200'
    })
})

Mock.mock(BASE_URL + '/sys/user/info', 'get', () => {
    return Mock.mock({
        code: '200',
        data: {
            id: '@guid', // 用户id
            username: '@first', // 用户名
            realName: '@cname', // 真实姓名
            'gender|0-2': 1, // 性别
            email: '@email', // 邮箱
            mobile: '@integer(13000000000, 19999999999)', // 手机号
            status: '@integer(0,1)', // 状态
            lastLoginTime: '@datetime',
            superAdmin: '@integer(0,1)',
            departmentList: [],
            admin: '@boolean'
        }
    })
})

Mock.mock(BASE_URL + '/sys/menu/permissions', 'get', () => {
    return Mock.mock({
        code: '200',
        data: ['sys:user:add', 'sys:user:edit', 'sys:user:delete']
    })
})

Mock.mock(BASE_URL + '/sys/menu/nav', 'get', () => {
    return Mock.mock({
        code: '200',
        data: [
            {
                id: '@guid',
                pid: '0',
                name: '',
                url: 'screen',
                type: 0,
                icon: '',
                permissions: '',
                sort: 1,
                createDate: '@datetime'
            }
        ]
    })
})
