<template>
    <ScreenDialog :visible="visible" :title="selected ? '安全合规事件详情' : '安全预警总览 · 安全与合规事件清单'" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div v-if="visible" v-loading="loading" class="warning-overview">
            <template v-if="selected">
                <div class="context"><span>当前记录：<strong>{{ selected.name }}</strong> 来自 安全预警总览 · 安全与合规事件清单</span><button type="button" @click="back">← 返回上级</button></div>
                <div key="detail" class="scroll-body">
                    <section><h4>预警类型统计 <small>货运预警线索 · 日更新</small></h4>
                        <div class="stats"><div v-for="item in detailStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                        <div class="fields"><div v-for="item in detailFields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
                    </section>
                    <section><h4>近 12 个月该类预警（起）</h4><div v-if="detailTrend.length" ref="detailChart" class="chart" /><Empty v-else icon-hide auto description="暂无数据" /></section>
                    <section v-for="table in detailTables" :key="table.title"><div class="section-head"><h4>{{ table.title }}</h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div><el-table :data="table.rows" size="mini"><el-table-column v-for="(col, i) in table.columns" :key="col" :label="col" :prop="String(i)" show-overflow-tooltip /></el-table></section>
                </div>
            </template>
            <div v-else key="overview" class="scroll-body">
                <div class="stats"><div v-for="item in stats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                <div class="charts">
                    <section v-for="panel in panels" :key="panel.title"><h4>{{ panel.title }}</h4>
                        <div v-if="panel.rows && panel.rows.length" class="bars"><div v-for="item in panel.rows" :key="item.name" class="bar-row"><span>{{ item.name }}</span><div class="bar-track"><i :style="{ width: (item.value / panel.max * 100) + '%' }" /></div><strong>{{ item.value }}</strong></div></div>
                        <div v-else-if="panel.chart && trend.length" ref="overviewChart" class="chart" />
                        <Empty v-else icon-hide auto description="暂无数据" />
                    </section>
                </div>
                <section><h4>安全与合规事件清单</h4><el-table :data="warningRows" height="280" size="mini" class="warning-table" @row-click="openDetail"><el-table-column prop="name" label="预警名称" min-width="180" show-overflow-tooltip /><el-table-column prop="typeName" label="预警类型" width="110" /><el-table-column prop="levelText" label="预警等级" width="90" /><el-table-column prop="regionName" label="发生区县" min-width="110" show-overflow-tooltip /><el-table-column prop="recordDate" label="发生日期" width="110" /><el-table-column label="处置状态" width="110"><template slot-scope="scope"><span class="badge" :class="{ overdue: ['已逾期', '待处置', '处理中'].includes(scope.row.statusText) }">{{ scope.row.statusText }}</span></template></el-table-column></el-table></section>
            </div>
        </div>
    </ScreenDialog>
</template>
<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
import Empty from '@/components/Empty'
import { getWarningsOverview, getPortRecords } from '@/api/screen/freight'
import { pickData, toNum, formatNumberOrDash, hasValue, getBusinessYear } from '../../utils'

// 预警类型编码 → 中文名（接口未返回名称字典，缺失时展示原始 key，与 FreightDrill LABELS 口径一致）
const TYPE_NAMES = { fatigue: '疲劳驾驶', license: '资质预警', speeding: '超速', qualification: '经营许可证到期', operation: '违规营运' }
// 处置状态编码 → 中文
const STATUS_NAMES = { pending: '待处置', processing: '处理中', disposed: '已处置', handled: '已处理', overdue: '已逾期' }
// 预警等级编码 → 中文
const LEVEL_NAMES = { high: '高', medium: '中', low: '低' }

// 客户端聚合：按字段值计数
function countBy(rows, field) {
    return rows.reduce((acc, row) => { const key = row[field]; if (hasValue(key)) acc[key] = (acc[key] || 0) + 1; return acc }, {})
}

// 按月聚合事件数：recordDate（YYYY-MM-DD）→ 月份计数，按月升序
function monthlyTrend(rows) {
    const counts = countBy(rows.map(row => ({ ...row, month: String(row.recordDate || '').slice(0, 7) })), 'month')
    return Object.keys(counts).sort().map(month => [month, counts[month]])
}

export default {
    components: { ScreenDialog, Empty },
    props: { visible: Boolean },
    data() { return { selected: null, chart: null, loading: false, overview: null, clues: [] } },
    computed: {
        // 安全与合规事件清单（真实事件行，按发生日期倒序）
        warningRows() {
            return [...this.clues].sort((a, b) => String(b.recordDate || '').localeCompare(String(a.recordDate || ''))).map(row => ({
                ...row,
                name: hasValue(row.name) ? row.name : '-',
                regionName: hasValue(row.regionName) ? row.regionName : '-',
                recordDate: hasValue(row.recordDate) ? row.recordDate : '-',
                typeName: TYPE_NAMES[row.type] || (hasValue(row.type) ? row.type : '-'),
                levelText: LEVEL_NAMES[row.level] || (hasValue(row.level) ? row.level : '-'),
                statusText: STATUS_NAMES[row.status] || (hasValue(row.status) ? row.status : '-')
            }))
        },
        stats() {
            const overview = this.overview || {}
            const total = toNum(overview.total, 0)
            const handled = toNum(overview.handledCount, 0)
            const rate = hasValue(overview.handledCount) && hasValue(overview.total) && total ? (handled / total * 100).toFixed(1) : '-'
            return [
                { label: '预警总数', value: formatNumberOrDash(overview.total), unit: '起' },
                { label: '经营资质预警', value: formatNumberOrDash(overview.qualificationCount), unit: '起' },
                { label: '违规营运预警', value: formatNumberOrDash(overview.operationCount), unit: '起' },
                { label: '已处理 / 处置率', value: formatNumberOrDash(overview.handledCount) + ' / ' + rate, unit: '%' }
            ]
        },
        // 柱状面板通用构造：编码计数 → [{ name, value }]，仅保留有值的项
        codeBars() {
            return entries => Object.entries(entries || {})
                .map(([key, value]) => ({ name: key, value: toNum(value, 0) }))
                .filter(item => item.value > 0)
        },
        panels() {
            const overview = this.overview || {}
            const typeRows = this.codeBars(overview.types).map(item => ({ ...item, name: TYPE_NAMES[item.name] || item.name }))
            const statusCounts = countBy(this.clues, 'status')
            const statusRows = Object.keys(STATUS_NAMES)
                .map(key => ({ name: STATUS_NAMES[key], value: toNum(statusCounts[key], 0) + (key === 'overdue' ? toNum(overview.overdueCount, 0) : 0) }))
                .filter(item => item.value > 0)
            const levelCounts = countBy(this.clues, 'level')
            const levelRows = Object.keys(levelCounts).map(key => ({ name: LEVEL_NAMES[key] || key, value: levelCounts[key] }))
            const panels = [
                { title: '预警类型构成（起）', rows: typeRows, max: Math.max(...typeRows.map(item => item.value), 1) },
                { title: '预警处置状态构成（起）', rows: statusRows, max: Math.max(...statusRows.map(item => item.value), 1) },
                { title: '近 12 月预警趋势（起）', chart: true },
                { title: '预警等级构成（起）', rows: levelRows, max: Math.max(...levelRows.map(item => item.value), 1) }
            ]
            return panels
        },
        // 近 12 月全市预警趋势（真实事件按月聚合）
        trend() { return monthlyTrend(this.clues) },
        // 当前选中事件的同类型事件集合（详情统计/趋势/清单的数据源）
        sameTypeRows() { return this.selected ? this.clues.filter(row => row.type === this.selected.type) : [] },
        detailStats() {
            const total = this.clues.length
            const count = this.sameTypeRows.length
            const disposed = this.sameTypeRows.filter(row => row.status === 'disposed' || row.status === 'handled').length
            const rate = count ? (disposed / count * 100).toFixed(1) : '-'
            return [
                { label: '该类型预警数', value: count, unit: '起' },
                { label: '占预警总数', value: total ? (count / total * 100).toFixed(1) : '-', unit: '%' },
                { label: '已处置', value: disposed, unit: '起' },
                { label: '处置率', value: rate, unit: '%' }
            ]
        },
        detailFields() {
            const s = this.selected
            return [
                { label: '预警名称', value: s.name },
                { label: '预警类型', value: TYPE_NAMES[s.type] || (hasValue(s.type) ? s.type : '-') },
                { label: '预警等级', value: LEVEL_NAMES[s.level] || (hasValue(s.level) ? s.level : '-') },
                { label: '处置状态', value: STATUS_NAMES[s.status] || (hasValue(s.status) ? s.status : '-') },
                { label: '发生区县', value: s.regionName || '-' },
                { label: '发生地点', value: s.location || '-' },
                { label: '触发时间', value: s.triggeredAt ? String(s.triggeredAt).slice(0, 10) : '-' },
                { label: '处置时限', value: s.dueDate || '-' },
                { label: '数据日期', value: s.recordDate || '-' },
                { label: '数据来源', value: '货运预警线索库' }
            ]
        },
        detailTrend() { return monthlyTrend(this.sameTypeRows) },
        detailTables() {
            const rowsOf = list => list.map(row => [row.name, LEVEL_NAMES[row.level] || (hasValue(row.level) ? row.level : '-'), row.regionName || '-', row.recordDate || '-', STATUS_NAMES[row.status] || (hasValue(row.status) ? row.status : '-')])
            const columns = ['预警名称', '预警等级', '发生区县', '发生日期', '处置状态']
            return [
                { title: '同类型预警事件清单', columns, rows: rowsOf(this.sameTypeRows) },
                { title: '同区县预警事件清单', columns, rows: rowsOf(this.selected && this.selected.regionCode ? this.clues.filter(row => row.regionCode === this.selected.regionCode) : []) }
            ]
        }
    },
    watch: { visible(value) { if (value) { this.selected = null; this.fetchData() } else this.dispose() } },
    beforeDestroy() { this.dispose() },
    methods: {
        fetchData() {
            this.loading = true
            const year = getBusinessYear()
            // 自然年口径：总览 + 全量预警线索（getPortRecords 自动翻页并处理 NO_DATA）
            Promise.all([
                getWarningsOverview({ period: 'year', year }).catch(() => null),
                getPortRecords('/v1/freight/warning-clues', { period: 'year', pageSize: 100 }).catch(() => null)
            ]).then(([overviewRes, clueResult]) => {
                this.overview = pickData(overviewRes)
                this.clues = (clueResult && clueResult.records) || []
                this.$nextTick(this.draw)
            }).finally(() => { this.loading = false })
        },
        openDetail(row) { this.selected = row; this.draw() },
        back() { this.selected = null; this.draw() },
        dispose() { if (this.chart) { this.chart.dispose(); this.chart = null } },
        lineOption(months, values) {
            return { grid: { left: 45, right: 20, top: 20, bottom: 30 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: months, axisLabel: { color: '#87a1c3' }}, yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: '#edf3fb' }}, axisLabel: { color: '#87a1c3' }}, series: [{ type: 'line', data: values, itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.18)' }}] }
        },
        draw() {
            this.dispose()
            this.$nextTick(() => {
                const el = this.selected ? this.$refs.detailChart : this.$refs.overviewChart
                if (!el) return
                const trend = this.selected ? this.detailTrend : this.trend
                this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
                this.chart.setOption(this.lineOption(trend.map(([month]) => month.slice(2)), trend.map(([, value]) => value)))
            })
        },
        exportTable(table) { const csv = [table.columns, ...table.rows].map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = table.title + '.csv'; link.click(); URL.revokeObjectURL(url) }
    }
}
</script>
<style lang="scss" scoped>
.warning-overview { color: #263b5b; font-size: 13px; .scroll-body { max-height: 800px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; } section { padding: 4px 14px 12px; margin-bottom: 12px; background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #8ca5c5; font-weight: normal; font-size: 11px; } }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 12px; div { padding: 12px; border: 1px solid #cde0ff; border-radius: 5px; background: #f6faff; } span, strong { display: block; } span { color: #8197b4; font-size: 12px; } strong { margin-top: 6px; font-size: 21px; } small { margin-left: 4px; font-size: 12px; color: #8ca5c5; } }
.charts { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; section { margin: 0; } margin-bottom: 12px; }.chart { height: 210px; }.bars { display: grid; gap: 14px; padding: 14px 0; }.bar-row { display: grid; grid-template-columns: 140px 1fr 38px; align-items: center; gap: 10px; }.bar-row strong { text-align: right; }.bar-track { height: 24px; border-radius: 4px; background: #edf4fc; overflow: hidden; i { display: block; height: 100%; background: linear-gradient(90deg, #88baff, #2e80f6); border-radius: 4px; } }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 16px; div { display: flex; gap: 8px; padding: 10px 0; border-top: 1px dashed #e4edfa; } span { color: #8197b4; } }.context { display: flex; justify-content: space-between; color: #8da4c3; margin-bottom: 12px; strong { color: #496587; } button { border: 0; color: #2e80f6; background: transparent; cursor: pointer; } }.section-head { display: flex; align-items: center; justify-content: space-between; }.warning-table { cursor: pointer; }.badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.overdue { color: #d98221; background: #fff1df; } }
</style>
