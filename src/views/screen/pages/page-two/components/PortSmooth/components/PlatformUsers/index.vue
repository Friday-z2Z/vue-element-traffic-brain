<template>
    <ScreenPanel title="易港通平台用户" fill class="platform-users">
        <div v-loading="loading" class="platform-users__body" role="button" tabindex="0" @click="visible = true" @keydown.enter="visible = true">
            <template v-if="latest.date">
                <div class="platform-users__stats"><div v-for="item in cards" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>人</small></strong></div></div>
                <div class="platform-users__caption"><span>近 7 日日活</span><span>数据截至 {{ latest.date }}</span></div>
                <Trend :rows="daily" field="dailyActive" mini />
            </template>
            <div v-else-if="!loading" class="platform-users__empty">暂无平台用户数据</div>
        </div>
        <ScreenDialog :visible.sync="visible" :title="selected ? '平台用户月度详情' : '易港通平台用户情况'" :width="1100">
            <div v-if="visible" class="platform-users__dialog">
                <div v-if="selected" class="platform-users__context">当前记录：<strong>{{ selected.date.slice(0, 7) }}</strong><button type="button" @click="selected = null">← 返回上级</button></div>
                <div class="platform-users__dialog-stats"><div v-for="item in detailCards" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                <template v-if="selected">
                    <section><h4>平台用户月度档案</h4><div class="platform-users__fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div></section>
                    <section><h4>近 12 个月日活用户（人）</h4><Trend :rows="monthly" field="dailyActive" /></section>
                    <section><div class="platform-users__section-heading"><h4>当月周度活跃</h4><el-button size="mini" plain type="primary" :disabled="!weekly.length" @click="exportWeekly">导出</el-button></div><el-table :data="weekly" size="mini" empty-text="暂无数据"><el-table-column v-for="col in weekColumns" :key="col.label" :prop="col.prop" :label="col.label" /></el-table></section>
                    <section><div class="platform-users__section-heading"><h4>注册用户构成</h4><el-button size="mini" plain type="primary" :disabled="!composition.length" @click="exportComposition">导出</el-button></div><el-table :data="composition" size="mini" empty-text="暂无数据"><el-table-column prop="name" label="主体类型" /><el-table-column prop="registered" label="注册人数（人）" /><el-table-column prop="share" label="占比" /><el-table-column prop="change" label="较上月" /></el-table></section>
                </template>
                <template v-else>
                    <section><h4>近 12 个月日活用户（人）</h4><Trend :rows="monthly" field="dailyActive" /></section>
                    <div class="platform-users__charts"><section><h4>近 12 个月月活用户（人）</h4><Trend :rows="monthly" field="monthlyActive" /></section><section><h4>注册用户按主体类型（人）</h4><Composition :rows="composition" /></section></div>
                    <section><h4>平台用户月度明细（近 6 个月）</h4><el-table :data="recentMonths" size="mini" class="platform-users__table" empty-text="暂无数据" @row-click="openMonth"><el-table-column prop="month" label="月份" /><el-table-column prop="registered" label="注册用户（人）" /><el-table-column prop="daily" label="日活（人）" /><el-table-column prop="monthly" label="月活（人）" /><el-table-column prop="rate" label="月活跃率" /></el-table></section>
                </template>
            </div>
        </ScreenDialog>
    </ScreenPanel>
</template>
<script>
import { ScreenPanel, ScreenDialog } from '@/views/screen/components'
import { getPortPlatformUsers } from '@/api/screen/freight'
import Trend from './Trend'
import Composition from './Composition'
import * as XLSX from 'xlsx'

const LABELS = { driver: '集卡司机', owner: '货主', carrier: '承运企业', operator: '运营人员' }
const show = value => value == null || value === '' ? '-' : Number(value).toLocaleString('zh-CN')
const rate = value => value == null || value === '' ? '-' : `${value}%`
export default {
    name: 'PortPlatformUsers',
    components: { ScreenPanel, ScreenDialog, Trend, Composition },
    data() { return { loading: true, visible: false, selected: null, data: null, weekColumns: [{ prop: 'week', label: '周次' }, { prop: 'dailyAverage', label: '日活均值（人）' }, { prop: 'weeklyActive', label: '周活（人）' }, { prop: 'newRegistered', label: '新增注册（人）' }, { prop: 'activeRate', label: '月活跃率' }] } },
    computed: {
        latest() { return this.data && this.data.latest || {} },
        daily() { return this.data && this.data.daily || [] },
        monthly() { return this.data && this.data.monthly || [] },
        weekly() { return [] },
        cards() { return [{ label: '注册用户', value: show(this.latest.registeredCount) }, { label: '日活', value: show(this.latest.dailyActive) }, { label: '月活', value: show(this.latest.monthlyActive) }] },
        detailCards() { const s = this.selected || this.latest; return [{ label: '注册用户', value: show(s.registeredCount), unit: '人' }, { label: '日活用户', value: show(s.dailyActive), unit: '人' }, { label: '月活用户', value: show(s.monthlyActive), unit: '人' }, { label: '月活跃率', value: rate(s.activeRate), unit: '' }] },
        composition() { const s = this.selected || this.latest; return (s.composition || []).map(row => ({ name: LABELS[row.subjectType] || row.subjectType || '-', raw: row.registeredCount, registered: show(row.registeredCount), share: s.registeredCount > 0 && row.registeredCount != null ? `${(row.registeredCount / s.registeredCount * 100).toFixed(1)}%` : '-', change: '-' })) },
        recentMonths() { return this.monthly.slice(-6).reverse().map(item => ({ ...item, month: item.date.slice(0, 7), registered: show(item.registeredCount), daily: show(item.dailyActive), monthly: show(item.monthlyActive), rate: rate(item.activeRate) })) },
        fields() {
            const s = this.selected
            const people = value => value == null || value === '' ? '-' : `${show(value)} 人`
            const [year, month] = s.date.split('-')
            return [
                { label: '统计月份', value: `${Number(month)}月（${year} 年）` },
                { label: '注册用户', value: people(s.registeredCount) },
                { label: '日活用户', value: people(s.dailyActive) },
                { label: '月活用户', value: people(s.monthlyActive) },
                { label: '月活跃率', value: rate(s.activeRate) },
                { label: '日活 / 月活', value: s.dailyActive != null && s.monthlyActive > 0 ? `${(s.dailyActive / s.monthlyActive * 100).toFixed(1)}%` : '-' },
                { label: '当月新增注册', value: '-' },
                { label: '活跃用户主体', value: '-' },
                { label: '数据来源', value: '易港通平台 · 用户中心（注册 / 登录日志）' },
                { label: '统计口径', value: '注册用户为累计去重人数，日活 / 月活为登录去重人数' }
            ]
        }
    },
    watch: { visible(value) { if (!value) this.selected = null } },
    created() { getPortPlatformUsers().then(res => { this.data = res && res.data || null }).catch(err => { console.warn('[甬港畅通] 平台用户查询失败', err); this.data = null }).finally(() => { this.loading = false }) },
    methods: {
        openMonth(row) { this.selected = row },
        exportTable(title, columns, rows) {
            const sheet = XLSX.utils.aoa_to_sheet([columns.map(col => col.label), ...rows.map(row => columns.map(col => row[col.prop] == null ? '-' : row[col.prop]))])
            const workbook = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(workbook, sheet, title)
            XLSX.writeFile(workbook, `${this.selected.date.slice(0, 7)}-${title}.xlsx`)
        },
        exportWeekly() { this.exportTable('当月周度活跃', this.weekColumns, this.weekly) },
        exportComposition() { this.exportTable('注册用户构成', [{ prop: 'name', label: '主体类型' }, { prop: 'registered', label: '注册人数（人）' }, { prop: 'share', label: '占比' }, { prop: 'change', label: '较上月' }], this.composition) }
    }
}
</script>
<style lang="scss" scoped>
.platform-users__section-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; h4 { margin-bottom: 0; } }
.platform-users { flex: .72 1 0 !important; min-height: 0; &__body { height: 100%; min-height: 0; display: flex; flex-direction: column; cursor: pointer; } &__stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; div { min-width: 0; } span { display: block; color: #657d9d; font-size: 12px; white-space: nowrap; } strong { display: block; color: #1774ef; font-size: 21px; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } small { margin-left: 3px; font-size: 11px; font-weight: normal; color: #8da7c7; } } &__caption { display: flex; justify-content: space-between; color: #788eac; font-size: 11px; margin-top: 5px; } &__empty { flex: 1; display: flex; align-items: center; justify-content: center; color: #91a2b8; font-size: 12px; } &__dialog { max-height: 75vh; overflow-y: auto; color: #2d4066; section { border: 1px solid #d6e5fa; background: #fff; border-radius: 6px; padding: 10px 14px; margin-bottom: 12px; } h4 { margin: 0 0 8px; font-size: 14px; &::before { content: ''; display: inline-block; width: 3px; height: 14px; background: #3287ff; margin-right: 8px; vertical-align: -2px; } } } &__dialog-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 12px; div { padding: 12px; background: #f1f7ff; border: 1px solid #c9ddf9; border-radius: 5px; } span, strong { display: block; } span { color: #7890ae; font-size: 12px; } strong { color: #213855; font-size: 20px; margin-top: 5px; } small { font-size: 11px; margin-left: 3px; color: #8da7c7; } } &__charts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } &__fields { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; div { padding: 8px 0; border-bottom: 1px dashed #e4edfa; } span { color: #8197b4; margin-right: 8px; } } &__context { color: #8197b4; margin-bottom: 12px; display: flex; gap: 8px; button { margin-left: auto; background: none; border: 0; color: #3287ff; cursor: pointer; } } &__table { cursor: pointer; } }
</style>
