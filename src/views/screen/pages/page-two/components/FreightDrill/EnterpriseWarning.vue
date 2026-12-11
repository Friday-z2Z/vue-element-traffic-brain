<template>
    <ScreenDialog :visible="visible" :title="selected ? '企业信用与事故详情' : '企业信用与事故明细（低分优先）'" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div v-if="visible" v-loading="loading" class="enterprise-warning">
            <div v-if="selected" class="context"><span>当前记录：<strong>{{ selected.name }}</strong> 来自 企业信用与事故明细（低分优先）</span><button type="button" @click="back">← 返回上级</button></div>
            <div :key="selected ? 'detail' : 'overview'" class="scroll-body">
                <template v-if="selected">
                    <section><h4>企业信用与事故归集 <small>省信用交通 + 执法管理 日更新</small></h4>
                        <div class="stats"><div v-for="item in detailStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                        <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
                    </section>
                    <section><h4>近 12 个月该企业预警（起）</h4><Empty auto icon-hide description="暂无数据" /></section>
                    <section v-for="table in tables" :key="table.title"><div class="section-head"><h4>{{ table.title }}</h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div><el-table :data="table.rows" size="mini" height="240"><el-table-column v-for="(col, i) in table.columns" :key="col" :label="col" :prop="String(i)" show-overflow-tooltip><template slot-scope="scope"><span v-if="col === '处置状态' || col === '结果'" class="badge" :class="{ warn: ['处置中', '整改中'].includes(scope.row[i]), bad: scope.row[i] === '已逾期' }">{{ scope.row[i] }}</span><template v-else>{{ scope.row[i] }}</template></template></el-table-column></el-table></section>
                </template>
                <template v-else>
                    <div class="stats"><div v-for="item in overviewStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                    <section><h4>企业预警数量排名（TOP8，起）</h4><div v-if="rankRows.length" ref="rankChart" class="chart" /><Empty v-else icon-hide auto description="暂无数据" /></section>
                    <section><h4>预警类型构成（起）</h4><div v-if="typeRows.length" ref="typeChart" class="chart" /><Empty v-else icon-hide auto description="暂无数据" /></section>
                    <section><h4>企业信用与事故明细（低分优先）</h4><el-table :data="rows" size="mini" height="280" class="clickable" @row-click="openDetail"><el-table-column prop="name" label="企业名称" min-width="220" show-overflow-tooltip /><el-table-column prop="scoreText" label="信用评分" width="100" /><el-table-column label="信用等级" width="100"><template slot-scope="scope"><span class="badge" :class="{ warn: ['C', 'D'].includes(scope.row.grade) }">{{ scope.row.grade }}</span></template></el-table-column><el-table-column prop="warnText" label="预警数" width="100" /><el-table-column prop="accidentText" label="事故数" width="100" /></el-table></section>
                </template>
            </div>
        </div>
    </ScreenDialog>
</template>
<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
import Empty from '@/components/Empty'
import request from '@/utils/request'
import { getEnterpriseRankings, getWarningsOverview } from '@/api/screen/freight'
import { pickData, toNum, formatNumberOrDash, hasValue, getBusinessYear } from '../../utils'

// 经营状态编码 → 中文（档案 operatingStatus，缺失时展示原始值）
const OPERATING_STATUS = { normal: '正常', abnormal: '异常' }

export default {
    components: { ScreenDialog, Empty },
    props: { visible: Boolean },
    data() { return { selected: null, charts: [], loading: false, rankings: [], overview: null, profile: null } },
    computed: {
        // 企业预警数：overview.enterpriseCounts 为 { 企业ID: 预警数 }
        warnCounts() { return (this.overview && this.overview.enterpriseCounts) || {} },
        // 企业信用与事故明细：信用评分低分优先（事故数接口未接入时展示 '-'）
        rows() {
            return [...this.rankings].sort((a, b) => {
                const scoreA = hasValue(a.score) ? toNum(a.score) : Number.POSITIVE_INFINITY
                const scoreB = hasValue(b.score) ? toNum(b.score) : Number.POSITIVE_INFINITY
                return scoreA - scoreB
            }).map(item => {
                const warn = toNum(this.warnCounts[item.enterpriseId], 0)
                return {
                    ...item,
                    name: hasValue(item.name) ? item.name : '-',
                    grade: hasValue(item.grade) ? item.grade : '-',
                    scoreText: formatNumberOrDash(item.score),
                    warnText: item.enterpriseId && hasValue(this.warnCounts[item.enterpriseId]) ? warn : '-',
                    accidentText: formatNumberOrDash(item.accidentCount)
                }
            })
        },
        rankRows() {
            return Object.entries(this.warnCounts)
                .map(([id, count]) => ({ id, count: toNum(count, 0), name: this.nameOf(id) }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 8)
        },
        // 预警类型构成（全市，接口 types 为 { 编码: 数量 }）
        typeRows() {
            const types = (this.overview && this.overview.types) || {}
            return Object.entries(types).map(([key, value]) => ({ name: key, value: toNum(value, 0) }))
        },
        overviewStats() {
            const overview = this.overview || {}
            const total = toNum(overview.total, 0)
            const counts = Object.entries(this.warnCounts).map(([, count]) => toNum(count, 0)).sort((a, b) => b - a)
            const top3 = counts.slice(0, 3).reduce((sum, count) => sum + count, 0)
            return [
                { label: '预警企业', value: counts.length ? formatNumberOrDash(counts.length) : '-', unit: '家' },
                { label: '预警总数', value: formatNumberOrDash(overview.total), unit: '起' },
                { label: '首位企业', value: counts.length ? formatNumberOrDash(counts[0]) : '-', unit: '起' },
                { label: '前三占比', value: total && counts.length ? (top3 / total * 100).toFixed(1) : '-', unit: '%' }
            ]
        },
        detailStats() {
            const s = this.selected
            return [
                { label: '信用评分', value: formatNumberOrDash(s.score), unit: '分' },
                { label: '信用等级', value: s.grade || '-', unit: '' },
                { label: '预警数', value: s.warnText, unit: '起' },
                { label: '事故数', value: s.accidentText, unit: '起' }
            ]
        },
        fields() {
            const s = this.selected
            const profile = this.profile || {}
            const status = profile.operatingStatus
            return [
                { label: '企业名称', value: s.name },
                { label: '所属区县', value: profile.regionName || '-' },
                { label: '统一社会信用代码', value: profile.unifiedCreditCode || '-' },
                { label: '法定代表人', value: profile.legalRepresentative || '-' },
                { label: '经营状态', value: hasValue(status) ? (OPERATING_STATUS[status] || status) : '-' },
                { label: '注册地址', value: profile.address || '-' },
                { label: '信用评分', value: formatNumberOrDash(s.score) + ' 分' },
                { label: '信用等级', value: s.grade || '-' },
                { label: '信用排名', value: hasValue(s.rank) ? '第 ' + s.rank + ' 名' : '-' },
                { label: '预警数', value: s.warnText + ' 起' },
                { label: '事故数', value: s.accidentText === '-' ? '-' : s.accidentText + ' 起' },
                { label: '数据来源', value: '省信用交通 + 执法管理' }
            ]
        },
        tables() {
            const columns = ['预警时间', '预警类型', '预警等级', '发生地点', '处置状态']
            // 预警线索未提供企业维度明细，接口字段就绪后自动回填
            return [
                { title: '预警明细', columns, rows: [] },
                { title: '处置记录', columns: ['时间', '处置环节', '责任单位', '结果'], rows: [] }
            ]
        }
    },
    watch: { visible(value) { if (value) { this.selected = null; this.fetchData() } else this.dispose() } },
    beforeDestroy() { this.dispose() },
    methods: {
        nameOf(id) {
            const row = this.rankings.find(item => item.enterpriseId === id)
            return row ? row.name : '企业 ' + id
        },
        fetchData() {
            this.loading = true
            const year = getBusinessYear()
            Promise.all([
                getEnterpriseRankings({ year }).catch(() => null),
                getWarningsOverview({ period: 'year', year }).catch(() => null)
            ]).then(([rankingRes, overviewRes]) => {
                const rankingData = pickData(rankingRes)
                this.rankings = (rankingData && rankingData.ranking) || []
                this.overview = pickData(overviewRes)
                this.$nextTick(this.draw)
            }).finally(() => { this.loading = false })
        },
        // 企业档案按名称检索（与 EnterpriseDetail 同口径），补充详情字段
        loadProfile(name) {
            this.profile = null
            request({ url: '/v1/enterprise/profiles', method: 'get', params: { keyword: name, page: 1, pageSize: 5 }}).then(res => {
                const data = pickData(res)
                const list = (data && data.list) || []
                const matched = this.selected ? list.find(row => row.name === this.selected.name || row.enterpriseId === this.selected.enterpriseId) : null
                this.profile = matched || list[0] || null
            }).catch(() => { this.profile = null })
        },
        openDetail(row) { this.selected = row; this.loadProfile(row.name); this.draw() },
        back() { this.selected = null; this.profile = null; this.draw() },
        dispose() { this.charts.forEach(chart => chart.dispose()); this.charts = [] },
        makeChart(el, option) { if (!el) return; const chart = echarts.init(el); chart.setOption(option); this.charts.push(chart) },
        draw() {
            this.dispose(); this.$nextTick(() => {
                if (this.selected) return
                this.makeChart(this.$refs.rankChart, { grid: { left: 130, right: 45, top: 10, bottom: 25 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'value' }, yAxis: { type: 'category', inverse: true, data: this.rankRows.map(row => row.name) }, series: [{ type: 'bar', barMaxWidth: 14, data: this.rankRows.map(row => row.count), itemStyle: { color: '#3287ff' }, label: { show: true, position: 'right' }}] })
                this.makeChart(this.$refs.typeChart, { color: ['#3287ff', '#67a5ff', '#2369c9', '#9bc5ff'], grid: { left: 45, right: 20, top: 42, bottom: 30 }, tooltip: { trigger: 'axis' }, legend: { top: 0 }, xAxis: { type: 'category', data: this.typeRows.map(row => row.name) }, yAxis: { type: 'value' }, series: [{ name: '预警数量', type: 'bar', barMaxWidth: 24, data: this.typeRows.map(row => row.value) }] })
            })
        },
        exportTable(table) { const csv = [table.columns, ...table.rows].map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = (this.selected ? this.selected.name + '-' : '') + table.title + '.csv'; link.click(); URL.revokeObjectURL(url) }
    }
}
</script>
<style lang="scss" scoped>
.enterprise-warning { color: #263b5b; font-size: 13px; .scroll-body { max-height: 800px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; } section { padding: 4px 14px 12px; margin-bottom: 12px; background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #8ca5c5; font-weight: normal; font-size: 11px; } }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 12px; div { padding: 12px; border: 1px solid #cde0ff; border-radius: 5px; background: #f6faff; } span, strong { display: block; } span { color: #8197b4; font-size: 12px; } strong { margin-top: 6px; font-size: 21px; } small { margin-left: 4px; font-size: 12px; color: #8ca5c5; } }
.chart { height: 210px; }.fields { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0 16px; div { display: flex; gap: 8px; padding: 10px 0; border-top: 1px dashed #e4edfa; } span { color: #8197b4; flex-shrink: 0; } strong { overflow-wrap: anywhere; } }.context { display: flex; justify-content: space-between; color: #8da4c3; margin-bottom: 12px; strong { color: #496587; } button { border: 0; color: #2e80f6; background: transparent; cursor: pointer; } }.section-head { display: flex; align-items: center; justify-content: space-between; }.clickable { cursor: pointer; }.badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.warn { color: #d98221; background: #fff1df; } &.bad { color: #df5151; background: #fff0f0; } }
</style>
