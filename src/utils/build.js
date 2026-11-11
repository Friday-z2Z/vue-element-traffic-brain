const path = require('path')
const fs = require('fs')
const moment = require('moment')

class BuildPlugin {
    // eslint-disable-next-line no-useless-constructor
    constructor() {}
    // webpack 会调用 plugin 实例的 apply 方法.
    apply(compiler) {
        compiler.hooks.compile.tap('BuildPlugin', (compilation) => {
            if (compiler.options.mode === 'production') {
                console.log('Generate updateTime number.')
                updateTime()
            }
        })
    }
}

function updateTime() {
    const d = new Date()
    const _updateTime = moment().format('YYYY.MM.DD.HH.mm') + d.getTime()
    fs.writeFileSync(path.join(__dirname, '../../public/updateTime.json'), JSON.stringify({ updateTime: _updateTime }))
}

module.exports = BuildPlugin
