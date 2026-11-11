<template>
    <div class="login-bg">
        <div class="login-container">
            <div class="title-container">
                <div class="title">{{ sysTitle }}</div>
            </div>
            <el-form
                ref="loginForm"
                :model="loginForm"
                :rules="loginRules"
                class="login-form"
                autocomplete="off"
                label-position="left"
                @submit.prevent
            >
                <div class="login-title">欢迎登录</div>
                <el-form-item prop="username">
                    <el-input
                        ref="username"
                        v-model.trim="loginForm.username"
                        placeholder="请输入账号"
                        type="text"
                        autocomplete="off"
                    >
                        <svg-icon slot="prefix" icon-class="user" :class="['el-input__icon', { 'valueable': loginForm.username }]" />
                    </el-input>
                </el-form-item>

                <el-form-item prop="password">
                    <el-input
                        ref="password"
                        v-model.trim="loginForm.password"
                        type="password"
                        placeholder="请输入密码"
                        autocomplete="off"
                        show-password
                        @keyup.enter.native="handleLogin"
                    >
                        <svg-icon slot="prefix" icon-class="password" :class="['el-input__icon', { 'valueable': loginForm.password }]" />
                    </el-input>
                </el-form-item>
                <el-button v-waves:hover :loading="loading" type="primary" class="login-button" @click.native.prevent="handleLogin">
                    登 录
                </el-button>
                <el-alert v-if="errorMessage" type="error" :closable="false" :title="errorMessage" style="margin-top: 22px;" />
            </el-form>
        </div>
    </div>
</template>

<script>
import { sysTitle } from '@/config'
import { mapGetters } from 'vuex'

export default {
    name: 'Login',
    data() {
        return {
            sysTitle,
            loginForm: {
                username: '',
                password: ''
            },
            loginRules: {
                username: [{ required: true, trigger: 'blur', message: '请输入账号' }],
                password: [{ required: true, trigger: 'blur', message: '请输入密码' }]
            },
            capsTooltip: false,
            loading: false,
            redirect: undefined,
            otherQuery: {},
            errorMessage: ''
        }
    },
    computed: {
        ...mapGetters(['permission_addRoutes'])
    },
    watch: {
        $route: {
            handler: function(route) {
                const query = route.query
                if (query) {
                    this.redirect = query.redirect
                    this.otherQuery = this.getOtherQuery(query)
                }
            },
            immediate: true
        }
    },
    methods: {
        handleLogin() {
            this.$refs.loginForm.validate(async(valid, validateErrorProp) => {
                if (valid) {
                    this.loading = true
                    try {
                        await this.$store.dispatch('user/login', this.loginForm)
                        this.$router.push({ path: '/' })
                        this.errorMessage = ''
                    } catch (e) {
                        this.errorMessage = e.message
                    } finally {
                        this.loading = false
                    }
                } else {
                    const keys = Object.keys(validateErrorProp)
                    this.$refs[keys[0]].focus()
                    return false
                }
            })
        },
        getOtherQuery(query) {
            return Object.keys(query).reduce((acc, cur) => {
                if (cur !== 'redirect') {
                    acc[cur] = query[cur]
                }
                return acc
            }, {})
        }
    }
}
</script>

<style lang="scss">
@import './login.scss';
</style>
