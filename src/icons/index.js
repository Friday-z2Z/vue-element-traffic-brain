import Vue from 'vue'
import SvgIcon from '@/components/SvgIcon'

// 全局注册组件
Vue.component('svg-icon', SvgIcon)

const requireAll = requireContext => requireContext.keys().map(requireContext)

// ============= 自动读取当前目录下 所有子文件夹 的 svg =============
// 匹配：svg、svg2、svg-page
const autoReq = require.context('./', true, /\.svg$/)
requireAll(autoReq)

const svgFiles = require.context('./svg', true, /\.svg$/)
const iconList = svgFiles.keys().map(item => svgFiles(item))

export default {
    getNameList() {
        return iconList.map(item => item.default.id.replace('icon-', ''))
    }
}
