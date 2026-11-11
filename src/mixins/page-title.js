import { mapGetters } from 'vuex'
import { findNodeOrRootByCustomFilter, completePath } from '@/utils/index'

// 全局 mixin：根据当前路由从菜单数据（/sys/menu/nav）中派生当前菜单节点与页面标题
// 刷新后由路由守卫重新拉取菜单，标题依然可用；组件内直接使用 currentMenu / pageTitle
export default {
    computed: {
        ...mapGetters(['originMenu']),
        currentMenu() {
            const { path } = this.$route
            return findNodeOrRootByCustomFilter(this.originMenu, (item) => completePath(item.url) === path)
        },
        pageTitle() {
            return this.currentMenu?.name || ''
        }
    }
}
