<template>
    <ScreenDialog :visible="visible" :title="selected ? '区县供需运行详情' : '供需运行 · 各区县明细'" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div v-if="visible" v-loading="loading" class="district-warning">
            <div v-if="selected" class="context"><span>当前记录：<strong>{{ selected.name }}</strong> 来自 供需运行 · 各区县明细</span><button type="button" @click="back">← 返回上级</button></div>
            <div :key="selected ? 'detail' : 'overview'" class="scroll-body">
                <template v-if="selected">
                    <section><h4>区县供需运行 <small>货运市场监测 + 货运预警线索 日更新</small></h4><div class="stats"><div v-for="item in detailStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div><div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div></section>
                    <section><h4>近 12 个月该区县预警（起）</h4><div v-if="detailTrend.length" ref="detailChart" class="chart" /><Empty v-else icon-hide auto description="暂无数据" /></section>
                    <section v-for="table in tables" :key="table.title"><div class="section-head"><h4>{{ table.title }}</h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div><el-table :data="table.rows" height="240" size="mini"><el-table-column v-for="(col, i) in table.columns" :key="col" :label="col" :prop="String(i)" show-overflow-tooltip><template slot-scope="scope"><span v-if="col === '状态'" class="badge" :class="{ warn: scope.row[i] === '重点关注' }">{{ scope.row[i] }}</span><template v-else>{{ scope.row[i] }}</template></template></el-table-column></el-table></section>
                </template>
                <template v-else>
                    <div class="stats"><div v-for="item in overviewStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                    <section><h4>各区县日均货运量（{{ volumeUnit }}）</h4><div v-if="rows.length" ref="rankChart" class="chart" /><Empty v-else icon-hide auto description="暂无数据" /></section>
                    <section><h4>{{ selected ? '该区县预警类别构成（起）' : '全市预警类别构成（起）' }}</h4><div v-if="composition.length" class="bars"><div v-for="item in composition" :key="item.name" class="bar-row"><span>{{ item.name }}</span><div class="bar-track"><i :style="{ width: (item.value / compositionMax * 100) + '%' }" /></div><strong>{{ item.value }}</strong></div></div><Empty v-else icon-hide auto description="暂无数据" /></section>
                    <section><h4>各区县供需运行明细（{{ rows.length }} 个区县）</h4><el-table :data="rows" size="mini" height="280" class="clickable" @row-click="openDetail"><el-table-column prop="name" label="区县" min-width="160" /><el-table-column prop="dailyVolumeText" label="日均货运量（吨）" min-width="130" /><el-table-column prop="share" label="占比" min-width="100" /><el-table-column prop="cumulative" label="累计占比" min-width="120" /><el-table-column label="预警事件数" min-width="120"><template slot-scope="scope"><span class="badge" :class="{ warn: scope.row.warnCount > 0 }">{{ scope.row.warnText }}</span></template></el-table-column></el-table></section>
                </template>
            </div>
        </div>
    </ScreenDialog>
</template>
<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
import Empty from '@/components/Empty'
import { getSupplyDemand, getWarningsOverview, getPortRecords } from '@/api/screen/freight'
import { pickData, toNum, formatNumberOrDash, hasValue, getBusinessYear } from '../../utils'

// 预警类型编码 → 中文名（与 WarningOverview 同口径）
const TYPE_NAMES = { fatigue: '疲劳驾驶', license: '资质预警', speeding: '超速', qualification: '经营许可证到期', operation: '违规营运' }
const STATUS_NAMES = { pending: '待处置', processing: '处理中', disposed: '已处置', handled: '已处理', overdue: '已逾期' }
const LEVEL_NAMES = { high: '高', medium: '中', low: '低' }

// 按月聚合事件数（YYYY-MM 升序）
function monthlyTrend(rows) {
    const counts = {}
    rows.forEach(row => { const month = String(row.recordDate || '').slice(0, 7); if (month) counts[month] = (counts[month] || 0) + 1 })
    return Object.keys(counts).sort().map(month => [month, counts[month]])
}

export default {
    components: { ScreenDialog, Empty },
    props: { visible: Boolean },
    data() { return { selected: null, chart: null, loading: false, supply: null, overview: null, clues: [] } },
    computed: {
        districts() { return (this.supply && this.supply.districts) || [] },
        volumeUnit() { return (this.supply && hasValue(this.supply.volumeUnit) && String(this.supply.volumeUnit).toUpperCase() === 'T') ? '吨' : ((this.supply && this.supply.volumeUnit) || '-') },
        // 各区县供需运行明细：日均货运量占比/累计占比 + 注册地预警事件数
        rows() {
            const complete = this.districts.length > 0 && this.districts.every(item => hasValue(item.dailyVolume) && Number.isFinite(Number(item.dailyVolume)))
            const totalVolume = complete ? this.districts.reduce((sum, item) => sum + Number(item.dailyVolume), 0) : null
            let accumulated = 0
            return this.districts.map((item, index) => {
                const volume = hasValue(item.dailyVolume) && Number.isFinite(Number(item.dailyVolume)) ? Number(item.dailyVolume) : null
                if (volume !== null) accumulated += volume
                const warnCount = this.regionWarnCounts[item.code]
                return {
                    ...item,
                    name: hasValue(item.name) ? item.name : '-',
                    dailyVolumeText: formatNumberOrDash(item.dailyVolume),
                    share: totalVolume && volume !== null ? (volume / totalVolume * 100).toFixed(1) + '%' : '-',
                    cumulative: totalVolume && volume !== null ? (accumulated / totalVolume * 100).toFixed(1) + '%' : '-',
                    rank: index + 1,
                    warnCount: hasValue(warnCount) ? toNum(warnCount, 0) : null,
                    warnText: hasValue(warnCount) ? formatNumberOrDash(warnCount) : '-'
                }
            })
        },
        regionWarnCounts() { return (this.overview && this.overview.registrationRegionCounts) || {} },
        overviewStats() {
            const supply = this.supply || {}
            return [
                { label: '运价指数', value: formatNumberOrDash(supply.priceIndex), unit: '' },
                { label: '空载率', value: formatNumberOrDash(supply.emptyRate), unit: '%' },
                { label: '月均周转量', value: formatNumberOrDash(supply.monthlyTurnovers), unit: '' },
                { label: '覆盖区县', value: this.districts.length ? this.districts.length : '-', unit: '个' }
            ]
        },
        // 全市预警类别构成（总览） / 该区县预警类别构成（详情）
        composition() {
            const counts = this.selected ? this.regionTypeCounts : ((this.overview && this.overview.types) || {})
            return Object.entries(counts)
                .map(([key, value]) => ({ name: TYPE_NAMES[key] || key, value: toNum(value, 0) }))
                .filter(item => item.value > 0)
                .sort((a, b) => b.value - a.value)
        },
        compositionMax() { return Math.max(...this.composition.map(item => item.value), 1) },
        // 当前区县相关预警事件（注册地优先，发生地兜底）
        regionRows() {
            const code = this.selected && this.selected.code
            if (!code) return []
            return this.clues.filter(row => row.registrationRegionCode === code || row.regionCode === code)
        },
        regionTypeCounts() {
            return this.regionRows.reduce((acc, row) => { if (hasValue(row.type)) acc[row.type] = (acc[row.type] || 0) + 1; return acc }, {})
        },
        detailStats() {
            const s = this.selected
            return [
                { label: '日均货运量', value: formatNumberOrDash(s.dailyVolume), unit: this.volumeUnit === '-' ? '' : this.volumeUnit },
                { label: '占全市', value: s.share, unit: '' },
                { label: '预警事件数', value: s.warnText, unit: '起' },
                { label: '全市排名', value: '第 ' + s.rank + ' 名', unit: '' }
            ]
        },
        fields() {
            const s = this.selected
            const supply = this.supply || {}
            return [
                { label: '区县', value: hasValue(s.name) ? s.name : '-' },
                { label: '日均货运量', value: formatNumberOrDash(s.dailyVolume) + (this.volumeUnit === '-' ? '' : ' ' + this.volumeUnit) },
                { label: '占全市日均货运量', value: s.share },
                { label: '累计占比', value: s.cumulative },
                { label: '预警事件数', value: s.warnText === '-' ? '-' : s.warnText + ' 起' },
                { label: '运价指数（全市）', value: formatNumberOrDash(supply.priceIndex) },
                { label: '空载率（全市）', value: hasValue(supply.emptyRate) ? formatNumberOrDash(supply.emptyRate) + '%' : '-' },
                { label: '月均周转量（全市）', value: formatNumberOrDash(supply.monthlyTurnovers) },
                { label: '基准年', value: supply.baseYear || '-' },
                { label: '数据来源', value: '货运市场监测 + 货运预警线索' }
            ]
        },
        detailTrend() { return monthlyTrend(this.regionRows) },
        tables() {
            const eventRows = this.regionRows.map(row => [row.name, TYPE_NAMES[row.type] || (hasValue(row.type) ? row.type : '-'), LEVEL_NAMES[row.level] || (hasValue(row.level) ? row.level : '-'), row.recordDate || '-', STATUS_NAMES[row.status] || (hasValue(row.status) ? row.status : '-')])
            const monthRows = this.detailTrend.map(([month, count]) => {
                const monthRows = this.regionRows.filter(row => String(row.recordDate || '').slice(0, 7) === month)
                const disposed = monthRows.filter(row => row.status === 'disposed' || row.status === 'handled').length
                return [month, count, disposed, (disposed / count * 100).toFixed(1) + '%']
            })
            return [
                { title: '区内预警事件清单', columns: ['预警名称', '预警类型', '预警等级', '发生日期', '处置状态'], rows: eventRows },
                { title: '分月预警与处置', columns: ['月份', '预警数', '已处置数', '处置率'], rows: monthRows }
            ]
        }
    },
    watch: { visible(value) { if (value) { this.selected = null; this.fetchData() } else this.dispose() } },
    beforeDestroy() { this.dispose() },
    methods: {
        fetchData() {
            this.loading = true
            const year = getBusinessYear()
            Promise.all([
                getSupplyDemand({ year }).catch(() => null),
                getWarningsOverview({ period: 'year', year }).catch(() => null),
                getPortRecords('/v1/freight/warning-clues', { period: 'year', pageSize: 100 }).catch(() => null)
            ]).then(([supplyRes, overviewRes, clueResult]) => {
                this.supply = pickData(supplyRes)
                this.overview = pickData(overviewRes)
                this.clues = (clueResult && clueResult.records) || []
                this.$nextTick(this.draw)
            }).finally(() => { this.loading = false })
        },
        openDetail(row) { this.selected = row; this.draw() },
        back() { this.selected = null; this.draw() },
        dispose() { if (this.chart) { this.chart.dispose(); this.chart = null } },
        draw() {
            this.dispose(); this.$nextTick(() => {
                const el = this.selected ? this.$refs.detailChart : this.$refs.rankChart
                if (!el) return
                this.chart = echarts.init(el)
                if (this.selected) {
                    this.chart.setOption({ grid: { left: 50, right: 20, top: 20, bottom: 30 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: this.detailTrend.map(([month]) => month.slice(2)) }, yAxis: { type: 'value', scale: true }, series: [{ type: 'line', data: this.detailTrend.map(([, value]) => value), itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.18)' }}] })
                    return
                }
                this.chart.setOption({ grid: { left: 90, right: 45, top: 10, bottom: 25 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'value' }, yAxis: { type: 'category', inverse: true, data: this.rows.map(row => row.name || '-') }, series: [{ type: 'bar', barMaxWidth: 12, data: this.rows.map(row => hasValue(row.dailyVolume) ? row.dailyVolume : null), itemStyle: { color: '#3287ff' }, label: { show: true, position: 'right' }}] })
                this.chart.on('click', params => { const row = this.rows[params.dataIndex]; if (row) this.openDetail(row) })
            })
        },
        exportTable(table) { const csv = [table.columns, ...table.rows].map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = (this.selected ? this.selected.name + '-' : '') + table.title + '.csv'; link.click(); URL.revokeObjectURL(url) }
    }
}
</script>
<style lang="scss" scoped>
.district-warning { color: #263b5b; font-size: 13px; .scroll-body { max-height: 800px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; } section { padding: 4px 14px 12px; margin-bottom: 12px; background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #8ca5c5; font-weight: normal; font-size: 11px; } }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 12px; div { padding: 12px; border: 1px solid #cde0ff; border-radius: 5px; background: #f6faff; } span, strong { display: block; } span { color: #8197b4; font-size: 12px; } strong { margin-top: 6px; font-size: 21px; } small { margin-left: 4px; font-size: 12px; color: #8ca5c5; } }
.chart { height: 210px; }.bars { width: 60%; margin: auto; display: grid; gap: 10px; padding: 12px 0; }.bar-row { display: grid; grid-template-columns: 120px 1fr 36px; align-items: center; gap: 10px; }.bar-row strong { text-align: right; }.bar-track { height: 22px; border-radius: 4px; background: #edf4fc; overflow: hidden; i { display: block; height: 100%; background: linear-gradient(90deg, #88baff, #2e80f6); border-radius: 4px; } }
.fields { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0 16px; div { display: flex; gap: 8px; padding: 10px 0; border-top: 1px dashed #e4edfa; } span { color: #8197b4; flex-shrink: 0; } strong { overflow-wrap: anywhere; } }.context { display: flex; justify-content: space-between; color: #8da4c3; margin-bottom: 12px; strong { color: #496587; } button { border: 0; color: #2e80f6; background: transparent; cursor: pointer; } }.section-head { display: flex; align-items: center; justify-content: space-between; }.clickable { cursor: pointer; }.badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.warn { color: #d98221; background: #fff1df; } }
</style>
