<template>
    <div>
        <el-dropdown trigger="click" @command="handleCommand">
            <span class="user cursor">
                <el-avatar size="small" icon="el-icon-user-solid" class="icon-user" />
                <span class="name">
                    {{ userInfo.realName }}
                </span>
                <svg-icon v-if="userInfo.superAdmin" icon-class="solar-medal" />
            </span>
            <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="view-info">关于</el-dropdown-item>
                <el-dropdown-item command="update-password">修改密码</el-dropdown-item>
                <el-dropdown-item divided command="logout">
                    <span :style="{color: '#ff4e4c'}">退出</span>
                </el-dropdown-item>
            </el-dropdown-menu>
        </el-dropdown>
        <update-password :visible.sync="updatePasswordVisible" />
    </div>
</template>
<script>
import UpdatePassword from '../UpdatePassword'
import { mapGetters } from 'vuex'
export default {
    name: 'User',
    components: { UpdatePassword },
    data() {
        return {
            updatePasswordVisible: false
        }
    },
    computed: {
        ...mapGetters(['userInfo', 'device'])
    },
    methods: {
        async logout() {
            await this.$store.dispatch('user/logout')
            // 保留上一次页面 会有一个问题 权限更改后切换账号会跳转404
            // this.$router.push(`/login?redirect=${this.$route.fullPath}`)
            this.$router.push('/login/index')
        },
        handleCommand(command) {
            switch (command) {
                case 'view-info':
                    this.$router.push('/about/index')
                    break
                case 'update-password':
                    this.updatePasswordVisible = true
                    break
                case 'logout':
                    this.logout()
                    break
                default:
                    break
            }
        }
    }
}
</script>
<style lang="scss" scoped>
.user {
    height: 100%;
    width: fit-content;
    display: flex;
    white-space: nowrap;
    align-items: center;
    // margin-left: auto;
    padding-left: 10px;
    .icon-user {
        width: 26px;
        height: 26px;
        vertical-align: middle;
    }
    .name {
        margin: 0 5px;
    }
}
</style>
