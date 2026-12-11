<template>
    <ScreenDialog :visible.sync="currentVisible" :title="company ? company.name : '驾培企业详情'" :width="980">
        <div v-if="company" class="rx-dialog">
            <div class="rx-dialog__tabs">
                <button
                    v-for="item in tabs"
                    :key="item.key"
                    type="button"
                    :class="['rx-dialog__tab', { 'is-on': tab === item.key }]"
                    @click="tab = item.key"
                >{{ item.label }}</button>
            </div>
            <table v-if="tab === 'info'" class="rx-dialog__table rx-dialog__kv">
                <tbody>
                    <tr><td>驾培企业名称</td><td>{{ company.name }}</td><td>统一社会信用代码</td><td>{{ company.creditCode }}</td></tr>
                    <tr><td>企业地址</td><td>{{ company.address }}</td><td>等级标记</td><td>{{ company.level }}</td></tr>
                    <tr><td>教学场地数量</td><td>{{ (company.fields || []).length }} 个</td><td>学员数量</td><td>{{ company.students }} 人</td></tr>
                    <tr><td>教练数量</td><td>{{ company.coaches }} 人</td><td>教练车数量</td><td>{{ company.cars }} 辆</td></tr>
                    <tr><td>备案状态</td><td>已备案</td><td>经营状态</td><td>{{ company.status === '正常' ? '营业中' : company.status }}</td></tr>
                </tbody>
            </table>
            <table v-else-if="tab === 'car'" class="rx-dialog__table">
                <thead><tr><th>车牌号码</th><th>车牌颜色</th><th>培训车型</th><th>报废状态</th><th>备案状态</th></tr></thead>
                <tbody>
                    <tr v-if="!(company.vehicles || []).length"><td colspan="5">暂无记录</td></tr>
                    <tr v-for="item in company.vehicles || []" :key="item.plate">
                        <td class="is-name">{{ item.plate }}</td><td>{{ item.color }}</td><td>{{ item.model }}</td>
                        <td>{{ item.scrap }}</td><td>{{ item.record }}</td>
                    </tr>
                </tbody>
            </table>
            <table v-else-if="tab === 'field'" class="rx-dialog__table">
                <thead><tr><th>场地编号</th><th>场地名称</th><th>面积(㎡)</th><th>是否主场</th><th>备案状态</th><th>定位</th></tr></thead>
                <tbody>
                    <tr v-if="!(company.fields || []).length"><td colspan="6">暂无记录</td></tr>
                    <tr v-for="item in company.fields || []" :key="item.code" class="rx-dialog__row" @click="$emit('field', item)">
                        <td>{{ item.code }}</td>
                        <td class="is-name">{{ item.name }}</td>
                        <td>{{ item.area == null ? '-' : Number(item.area).toLocaleString() }}</td>
                        <td>{{ item.main ? '是' : '否' }}</td>
                        <td>{{ item.status === '正常' ? '已备案' : item.status }}</td>
                        <td><span class="rx-dialog__link" @click.stop="$emit('locate', item)">定位</span></td>
                    </tr>
                </tbody>
            </table>
            <table v-else-if="tab === 'coach'" class="rx-dialog__table">
                <thead><tr><th>教练员编号</th><th>教练员姓名</th><th>性别</th><th>备案状态</th></tr></thead>
                <tbody>
                    <tr v-if="!(company.teachers || []).length"><td colspan="4">暂无记录</td></tr>
                    <tr v-for="item in company.teachers || []" :key="item.code">
                        <td>{{ item.code }}</td><td class="is-name">{{ item.name }}</td><td>{{ item.gender }}</td><td>{{ item.record }}</td>
                    </tr>
                </tbody>
            </table>
            <table v-else class="rx-dialog__table">
                <thead>
                    <tr>
                        <th>学员姓名</th><th>学员编号</th><th>培训部分</th><th>培训总学时</th><th>培训车型</th>
                        <th>审核状态</th><th>送审日期</th><th>审核日期</th><th>审核结果</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="!(company.hours || []).length"><td colspan="9">暂无记录</td></tr>
                    <tr v-for="item in company.hours || []" :key="item.code">
                        <td class="is-name">{{ item.name }}</td><td>{{ item.code }}</td><td>{{ item.part }}</td>
                        <td>{{ item.hours }}</td><td>{{ item.model }}</td><td>{{ item.status }}</td>
                        <td>{{ item.sendDate }}</td><td>{{ item.auditDate }}</td><td>{{ item.result }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'

export default {
    name: 'DrivingDetailDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        company: { type: Object, default: null }
    },
    data() {
        return {
            tab: 'info',
            tabs: [
                { key: 'info', label: '企业信息' },
                { key: 'car', label: '教练车' },
                { key: 'field', label: '教学场地' },
                { key: 'coach', label: '教练员' },
                { key: 'hour', label: '学时阶段报审' }
            ]
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        }
    },
    watch: {
        visible(value) {
            if (value) this.tab = 'info'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './table.scss';
</style>
