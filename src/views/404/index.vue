<template>
    <div class="page-404 u-flex-y u-flex-center">
        <!-- <el-result icon="error" title="哎哟~页面丢失啦！" sub-title="请联系管理员！">
            <template slot="icon">
                <svg-icon icon-class="404" class="icon-404" />
            </template>
        </el-result> -->
        <Empty description="敬请期待" />
    </div>
</template>
<script>
import { Empty } from '@/components'
export default {
    name: 'Page404',
    components: { Empty }
}
</script>

<style lang="scss" scoped>
.page-404 {
    height: 100%;
    .icon-404 {
        font-size: 100px;
    }
}
</style>
