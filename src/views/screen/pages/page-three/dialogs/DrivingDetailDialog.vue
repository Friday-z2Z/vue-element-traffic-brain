<template>
    <ScreenDialog :visible.sync="currentVisible" :title="view ? view.name : '驾培企业详情'" :width="980">
        <div v-if="view" class="rx-dialog">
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
                    <tr><td>驾培企业名称</td><td>{{ view.name }}</td><td>统一社会信用代码</td><td>{{ view.creditCode }}</td></tr>
                    <tr><td>企业地址</td><td>{{ view.address }}</td><td>等级标记</td><td>{{ view.level }}</td></tr>
                    <tr><td>教学场地数量</td><td>{{ fieldTotal }} 个</td><td>学员数量</td><td>{{ view.students == null ? '-' : view.students }} 人</td></tr>
                    <tr><td>教练数量</td><td>{{ view.coaches == null ? '-' : view.coaches }} 人</td><td>教练车数量</td><td>{{ view.cars == null ? '-' : view.cars }} 辆</td></tr>
                    <tr><td>备案状态</td><td>{{ view.filingStatus || '已备案' }}</td><td>经营状态</td><td>{{ view.status === '正常' ? '营业中' : view.status }}</td></tr>
                </tbody>
            </table>
            <table v-else-if="tab === 'car'" class="rx-dialog__table">
                <thead><tr><th>车牌号码</th><th>车牌颜色</th><th>培训车型</th><th>报废状态</th><th>备案状态</th></tr></thead>
                <tbody>
                    <tr v-if="loading"><td colspan="5">加载中…</td></tr>
                    <tr v-else-if="!(view.vehicles || []).length"><td colspan="5">暂无记录</td></tr>
                    <tr v-for="item in view.vehicles || []" :key="item.plate">
                        <td class="is-name">{{ item.plate }}</td><td>{{ item.color }}</td><td>{{ item.model }}</td>
                        <td>{{ item.scrap }}</td><td>{{ item.record }}</td>
                    </tr>
                </tbody>
            </table>
            <table v-else-if="tab === 'field'" class="rx-dialog__table">
                <thead><tr><th>场地编号</th><th>场地名称</th><th>面积(㎡)</th><th>是否主场</th><th>备案状态</th><th>定位</th></tr></thead>
                <tbody>
                    <tr v-if="loading"><td colspan="6">加载中…</td></tr>
                    <tr v-else-if="!(view.fields || []).length"><td colspan="6">暂无记录</td></tr>
                    <tr v-for="item in view.fields || []" :key="item.code" class="rx-dialog__row" @click="$emit('field', item)">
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
                    <tr v-if="loading"><td colspan="4">加载中…</td></tr>
                    <tr v-else-if="!(view.teachers || []).length"><td colspan="4">暂无记录</td></tr>
                    <tr v-for="item in view.teachers || []" :key="item.code">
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
                    <tr v-if="loading"><td colspan="9">加载中…</td></tr>
                    <tr v-else-if="!(view.hours || []).length"><td colspan="9">暂无记录</td></tr>
                    <tr v-for="item in view.hours || []" :key="item.code">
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
import { loadDrivingSchoolProfile } from '../travel/query'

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
            ],
            // 打开时按 schoolId 拉取的企业档案与四类明细；未拉到前展示列表行数据
            profile: null,
            loading: false,
            loadToken: 0
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        view() {
            if (!this.company) return null
            if (!this.profile) return this.company
            return { ...this.company, ...this.profile }
        },
        fieldTotal() {
            const list = (this.view && this.view.fields) || []
            if (list.length) return list.length
            return this.view && this.view.sites != null ? this.view.sites : '-'
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.tab = 'info'
                this.load()
            }
        },
        company() {
            // 换一条记录时清掉上一家的档案，避免串数据
            this.profile = null
            if (this.visible) this.load()
        }
    },
    methods: {
        async load() {
            const schoolId = this.company && this.company.schoolId
            const token = ++this.loadToken
            this.profile = null
            if (!schoolId) return
            this.loading = true
            const profile = await loadDrivingSchoolProfile(schoolId).catch(() => null)
            // 快速切换记录时丢弃过期响应，避免上一家的数据串到当前弹窗
            if (token === this.loadToken) {
                this.profile = profile
                this.loading = false
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './table.scss';
</style>
