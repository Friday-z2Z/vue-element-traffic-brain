<template>
    <div class="page-scroll">
        <div class="about">
            <Panel title="系统设置">
                <Settings />
            </Panel>
            <Panel title="个人信息">
                <el-descriptions :column="2" direction="vertical" border>
                    <el-descriptions-item label="账号">{{ userInfo.username }}</el-descriptions-item>
                    <el-descriptions-item label="姓名">{{ userInfo.realName }}</el-descriptions-item>
                    <el-descriptions-item label="联系方式">{{ userInfo.mobile }}</el-descriptions-item>
                    <el-descriptions-item v-if="userInfo.superAdmin" label="超级管理员">
                        <svg-icon icon-class="solar-medal" />
                    </el-descriptions-item>
                </el-descriptions>
            </Panel>
            <Panel title="系统信息">
                <el-descriptions :column="1" direction="vertical" border>
                    <el-descriptions-item label="更新日期">{{ updateTime }}</el-descriptions-item>
                </el-descriptions>
            </Panel>
        </div>
    </div>
</template>
<script>
import { mapGetters } from 'vuex'
import Settings from '@/components/Settings'
import { Panel } from '@/components'

export default {
    name: 'About',
    components: { Settings, Panel },
    data() {
        return {
            gender: {
                0: '男',
                1: '女',
                99: '其他'
            }
        }
    },
    computed: {
        ...mapGetters(['userInfo', 'updateTime'])
    }
}
</script>
<style lang="scss" scoped>
.about {
    max-width: 1000px;
    margin: auto;
}
</style>
