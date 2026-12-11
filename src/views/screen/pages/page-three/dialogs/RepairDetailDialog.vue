<template>
    <ScreenDialog :visible.sync="currentVisible" :title="company ? company.name : '汽车维修企业详情'" :width="920">
        <div v-if="company" class="rx-dialog">
            <div class="rx-dialog__section">基础信息</div>
            <table class="rx-dialog__table rx-dialog__kv">
                <tbody>
                    <tr><td>企业简称</td><td>—</td><td>备案时间</td><td>{{ company.recordDate }}</td></tr>
                    <tr><td>统一信用代码</td><td>{{ company.creditCode }}</td><td>备案证号</td><td>{{ company.licenseNo }}</td></tr>
                    <tr><td>备案类型</td><td>{{ company.level }}汽车维修</td><td>企业类型</td><td>{{ company.companyType }}</td></tr>
                    <tr><td>所属辖区</td><td>{{ company.district }}</td><td>法人姓名</td><td>{{ company.legalPerson }}</td></tr>
                    <tr><td>门店类型</td><td>—</td><td>新能源承修</td><td>{{ company.newEnergy }}</td></tr>
                    <tr><td>样板店标记</td><td colspan="3">{{ company.sample }}</td></tr>
                    <tr><td>经营范围</td><td colspan="3">{{ company.scope }}</td></tr>
                    <tr><td>注册地址</td><td colspan="3">{{ company.address }}</td></tr>
                    <tr><td>经营地址</td><td colspan="3">{{ company.address }}</td></tr>
                    <tr><td>负责人</td><td>{{ company.owner }}</td><td>负责人电话</td><td>{{ company.phone }}</td></tr>
                </tbody>
            </table>
            <div class="rx-dialog__section">经营规模</div>
            <table class="rx-dialog__table rx-dialog__kv">
                <tbody>
                    <tr><td>员工总数</td><td>{{ company.staff }}</td><td>年维修量(辆次)</td><td>{{ company.yearlyVolume }}</td></tr>
                    <tr><td>经营状态</td><td>{{ company.status }}</td><td>数据更新时间</td><td>{{ company.updatedAt }}</td></tr>
                </tbody>
            </table>
            <div class="rx-dialog__section">服务质量评价</div>
            <table class="rx-dialog__table rx-dialog__kv">
                <tbody>
                    <tr><td>服务质量评分</td><td>{{ company.score }} 分</td><td>评价时间</td><td>{{ company.ratedAt }}</td></tr>
                    <tr><td>审核状态</td><td>{{ company.audit }}</td><td>达标标记</td><td>{{ company.pass == null ? '-' : (company.pass ? '达标' : '未达标') }}</td></tr>
                    <tr><td>信用等级评价</td><td>{{ company.credit }}</td><td>评价时间</td><td>{{ company.ratedAt }}</td></tr>
                </tbody>
            </table>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'

export default {
    name: 'RepairDetailDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        company: { type: Object, default: null }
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
