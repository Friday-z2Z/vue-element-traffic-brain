const { spawn } = require('child_process')
const path = require('path')

const major = Number(process.versions.node.split('.')[0])
const env = Object.assign({}, process.env)

// Node 17 起使用 OpenSSL 3，Vue CLI 4 需要旧算法提供器。
// Node 14 不允许把这个参数放进 NODE_OPTIONS，直接启动即可。
if (major >= 17) {
    const flag = '--openssl-legacy-provider'
    env.NODE_OPTIONS = env.NODE_OPTIONS ? `${env.NODE_OPTIONS} ${flag}` : flag
}

const cli = path.resolve(__dirname, '../node_modules/@vue/cli-service/bin/vue-cli-service.js')
const child = spawn(process.execPath, [cli, 'serve'], {
    stdio: 'inherit',
    env,
    cwd: path.resolve(__dirname, '..')
})

child.on('exit', code => {
    process.exit(code == null ? 1 : code)
})
