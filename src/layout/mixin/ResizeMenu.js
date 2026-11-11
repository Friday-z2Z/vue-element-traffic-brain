import store from '@/store'
import { debounce } from '@/utils'

export default {
    data() {
        return {
            menuContainer: null
        }
    },
    beforeDestroy() {
        this.menuContainer && this.$Erd.uninstall(this.menuContainer)
    },
    mounted() {
        const resizeHandler = debounce(this.$_resizeHandler, 50)
        const menuContainer = document.querySelector('.menu-container')
        this.menuContainer = menuContainer
        this.$Erd.listenTo(menuContainer, () => {
            resizeHandler()
        })
    },
    methods: {
        $_judgeDevice() {
            const container = document.querySelector('.menu-container')
            const target = document.querySelector('.menu-box')
            let container_width = 0
            let target_width = 0
            if (container) {
                container_width = container.getBoundingClientRect().width
            }
            if (target) {
                target_width = target.getBoundingClientRect().width
            }
            const { width } = store.state.app.menuCollapse
            const _width = width || target_width

            return {
                state: _width - container_width > 0,
                width: _width
            }
        },
        $_resizeHandler() {
            store.dispatch('app/toggleMenu', this.$_judgeDevice())
        }
    }
}
