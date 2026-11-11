<template>
    <div class="page-401 u-flex-y u-flex-center">
        <!-- <el-result icon="warning" sub-title="您没有访问权限，请联系管理员！">
            <template slot="icon">
                <svg-icon icon-class="401" class="icon-401" />
            </template>
        </el-result> -->
        <Empty icon-class="solar-lock" description="您没有访问权限，请联系管理员！" />
    </div>
</template>
<script>
import { Empty } from '@/components'

export default {
    name: 'Page401',
    components: { Empty }
}
</script>
<style lang="scss" scoped>
.page-401 {
    height: 100%;
    .icon-401 {
        font-size: 100px;
    }
}
</style>

