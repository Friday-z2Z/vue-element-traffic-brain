<template>
    <ScreenDialog :visible.sync="currentVisible" :title="field ? field.name : '教练场地详情'" :width="760">
        <div v-if="field" class="rx-dialog">
            <div class="rx-dialog__section">基础信息</div>
            <table class="rx-dialog__table rx-dialog__kv">
                <tbody>
                    <tr><td>场地名称</td><td>{{ field.name }}</td><td>所属驾校</td><td>{{ field.school }}</td></tr>
                    <tr><td>所在区县</td><td>{{ field.district }}</td><td>经营资质等级</td><td>{{ field.level }}</td></tr>
                    <tr><td>场地地址</td><td colspan="3">{{ field.address }}</td></tr>
                </tbody>
            </table>
            <div class="rx-dialog__section">场地信息</div>
            <table class="rx-dialog__table rx-dialog__kv">
                <tbody>
                    <tr><td>场地面积</td><td>{{ Number(field.area).toLocaleString() }} ㎡</td><td>教练车数</td><td>{{ field.cars }} 辆</td></tr>
                    <tr><td>状态</td><td>{{ field.status }}</td><td>数据更新时间</td><td>{{ field.updatedAt || '-' }}</td></tr>
                </tbody>
            </table>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'

export default {
    name: 'FieldDetailDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        field: { type: Object, default: null }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './table.scss';
</style>
