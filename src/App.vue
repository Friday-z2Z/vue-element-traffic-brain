<template>
    <div id="app">
        <router-view />
    </div>
</template>

<script>
export default {
    name: 'App',
    computed: {
        currentTheme() {
            return this.$store.state.settings.themeMode // 从Vuex中获取当前的主题值
        }
    },
    watch: {
        currentTheme(newVal, oldVal) {
            const element = document.documentElement
            element.className = newVal
        }
    },
    mounted() {
        const element = document.documentElement
        element.className = this.currentTheme
    }
}
</script>
