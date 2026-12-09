'use strict'
const path = require('path')
const defaultConfig = require('./src/config.js')
const BuildPlugin = require('./src/utils/build')

function resolve(dir) {
    return path.join(__dirname, dir)
}

const name = defaultConfig.sysTitle

const port = process.env.port || process.env.npm_config_port || 9527

// https://cli.vuejs.org/config/
module.exports = {
    publicPath: '/apgczx/',
    outputDir: 'dist',
    assetsDir: 'static',
    lintOnSave: process.env.NODE_ENV === 'development',
    productionSourceMap: false,
    parallel: false,
    devServer: {
        port: port,
        hot: true,
        open: true,
        proxy: {
            '/archive-showcase': {
                target: 'http://jtdn.jtj.ningbo.gov.cn:38080',
                changeOrigin: true,
                pathRewrite: { '^/archive-showcase': '/filesystem/api/external/agency-showcase' },
                onProxyReq(proxyReq) {
                    proxyReq.removeHeader('x-api-key')
                    proxyReq.setHeader('X-API-Key', process.env.AGENCY_SHOWCASE_API_KEY || "gCaE6XAJNaBavejTMF0yUnrdCfNtqg33fARgC8cbQPg")
                }
            },
            [process.env.VUE_APP_BASE_URL]: {
                target: process.env.VUE_APP_BASE_API,
                changeOrigin: true,
                pathRewrite: {
                    ['^' + process.env.VUE_APP_BASE_URL]: ''
                }
            }
        }
    },
    configureWebpack: {
        name: name,
        resolve: {
            alias: {
                '@': resolve('src')
            }
        },
        plugins: [
            new BuildPlugin()
        ]
    },
    css: {
        loaderOptions: {
            sass: {
                prependData: `@import '@/styles/custom-variable.scss';@import '@/styles/element-variables.scss';@import '@/styles/screen-variables.scss';`, // 注意此处的 ; 不能少！ node-sass 配置全局变量
                sassOptions: { outputStyle: 'expanded' }
            }
        }
    },
    chainWebpack(config) {
        config.plugin('preload').tap(() => [
            {
                rel: 'preload',
                fileBlacklist: [/\.map$/, /hot-update\.js$/, /runtime\..*\.js$/],
                include: 'initial'
            }
        ])

        // when there are many pages, it will cause too many meaningless requests
        config.plugins.delete('prefetch')

        // set svg-sprite-loader
        config.module
            .rule('svg')
            .exclude.add(resolve('src/icons'))
            .end()
        config.module
            .rule('icons')
            .test(/\.svg$/)
            .include.add(resolve('src/icons'))
            .end()
            .use('svg-sprite-loader')
            .loader('svg-sprite-loader')
            .options({
                symbolId: 'icon-[name]'
            })
            .end()
        config.module
            .rule('geojson')
            .test(/\.geojson$/)
            .use('raw-loader')
            .loader('raw-loader')
            .end()
        // 编译时去除标签换行之间的空格
        config.module
            .rule('vue')
            .test(/\.vue$/)
            .use('vue-loader')
            .loader('vue-loader')
            .tap(options => {
                options.compilerOptions.preserveWhitespace = false
                return options
            })
            .end()

        config
            .when(process.env.NODE_ENV !== 'development',
                config => {
                    config
                        .plugin('ScriptExtHtmlWebpackPlugin')
                        .after('html')
                        .use('script-ext-html-webpack-plugin', [{
                            // `runtime` must same as runtimeChunk name. default is `runtime`
                            inline: /runtime\..*\.js$/
                        }])
                        .end()
                    config
                        .optimization.splitChunks({
                            chunks: 'all',
                            cacheGroups: {
                                libs: {
                                    name: 'chunk-libs',
                                    test: /[\\/]node_modules[\\/]/,
                                    priority: 10,
                                    chunks: 'initial' // only package third parties that are initially dependent
                                },
                                elementUI: {
                                    name: 'chunk-elementUI', // split elementUI into a single package
                                    priority: 20, // the weight needs to be larger than libs and app or it will be packaged into libs or app
                                    test: /[\\/]node_modules[\\/]_?element-ui(.*)/ // in order to adapt to cnpm
                                },
                                commons: {
                                    name: 'chunk-commons',
                                    test: resolve('src/components'), // can customize your rules
                                    minChunks: 3, //  minimum common number
                                    priority: 5,
                                    reuseExistingChunk: true
                                }
                            }
                        })
                    config.optimization.runtimeChunk('single')
                }
            )
    }
}
