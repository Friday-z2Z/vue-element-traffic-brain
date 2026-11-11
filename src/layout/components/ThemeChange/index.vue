<template>
    <svg-icon :icon-class="themeMode === 'light' ? 'solar-sun' : 'solar-moon'" class="theme-mode-icon cursor" @click="themeIconClick" />
</template>
<script>
export default {
    name: 'ThemeChange',
    data() {
        return {}
    },
    computed: {
        themeMode: {
            get() {
                return this.$store.state.settings.themeMode
            },
            set(val) {
                localStorage.setItem('theme-mode', val)
                this.$store.dispatch('settings/changeSetting', {
                    key: 'themeMode',
                    value: val
                })
            }
        }
    },
    methods: {
        themeIconClick(event) {
            if (!document.startViewTransition) {
                this.$message.warning('当前浏览器版本过低，不支持主题切换，请升级浏览器版本！')
                return
            }
            const transition = document.startViewTransition(() => {
                this.themeMode = this.themeMode === 'light' ? 'dark' : 'light'
            })
            transition.ready.then(() => {
                const x = event.clientX
                const y = event.clientY
                const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
                const clipPath = [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
                document.documentElement.animate(
                    {
                        clipPath: this.themeMode === 'dark' ? [...clipPath].reverse() : clipPath
                    },
                    {
                        duration: 400,
                        easing: 'ease-in',
                        pseudoElement: this.themeMode === 'dark'
                            ? '::view-transition-old(root)'
                            : '::view-transition-new(root)'
                    }
                )
            })
        }
    }
}
</script>
<style lang="scss" scoped>
.theme-mode-icon {
    transition: all 0.25;
}
</style>
