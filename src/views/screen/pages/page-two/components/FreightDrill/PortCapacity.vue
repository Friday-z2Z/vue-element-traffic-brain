<template>
    <div class="capacity">
        <template v-if="selected">
            <div class="capacity__breadcrumb">当前记录：<strong>{{ selected[0] }}</strong><button type="button" @click="back">← 返回上级</button></div>
            <section class="capacity__card">
                <h4>企业基础信息 <small>易港通 · 货代船代备案</small></h4>
                <div class="capacity__stats"><div v-for="item in detailStats" :key="item[0]"><span>{{ item[0] }}</span><strong>{{ item[1] }}</strong></div></div>
                <div class="capacity__fields"><div v-for="item in detailFields" :key="item[0]" :class="{ 'capacity__field--wide': item[0] === '注册地址' }"><span>{{ item[0] }}</span><b>{{ item[1] }}</b></div></div>
            </section>
            <section class="capacity__card"><h4>近 5 年年业务量（万TEU）</h4><div ref="detailChart" class="capacity__chart" /></section>
            <section class="capacity__card"><h4>年度业务量（万TEU） <FreightExportButton :columns="['年度', '业务量', '同比', '主要航线']" :rows="annualRows" filename="年度业务量" /></h4><div class="capacity__table"><div class="capacity__row capacity__row--four capacity__row--head"><span>年度</span><span>业务量</span><span>同比</span><span>主要航线</span></div><div v-for="row in annualRows" :key="row[0]" class="capacity__row capacity__row--four"><span v-for="(cell, i) in row" :key="i">{{ cell }}</span></div></div></section>
            <section class="capacity__card"><h4>主要合作方 <FreightExportButton :columns="['合作方', '合作类型', '年箱量(TEU)', '合作年限']" :rows="partners" filename="主要合作方" /></h4><div class="capacity__table"><div class="capacity__row capacity__row--four capacity__row--head"><span>合作方</span><span>合作类型</span><span>年箱量(TEU)</span><span>合作年限</span></div><div v-for="row in partners" :key="row[0]" class="capacity__row capacity__row--four"><span v-for="(cell, i) in row" :key="i">{{ cell }}</span></div></div></section>
        </template>
        <template v-else>
            <div class="capacity__tabs"><button v-for="item in ['整体运输能力', '效率分析']" :key="item" type="button" :class="{ active: tab === item }" @click="switchTab(item)">{{ item }}</button></div>
            <section class="capacity__card"><h4>{{ tab === '整体运输能力' ? '货代船代企业数量' : '港口运输效率' }} <small>易港通</small></h4><div class="capacity__stats"><div v-for="item in stats" :key="item[0]"><span>{{ item[0] }}</span><strong>{{ item[1] }}<small>{{ item[2] }}</small></strong></div></div></section>
            <div class="capacity__charts">
                <section class="capacity__card"><h4>{{ tab === '整体运输能力' ? '提箱单货物重量统计（近13日）' : '单车进出港运输次数统计' }} <small>{{ tab === '整体运输能力' ? '提箱单' : '提箱作业' }}</small></h4><div class="capacity__segments"><button v-for="item in periods" :key="item" type="button" :class="{ active: period === item }" @click="setPeriod(item)">{{ item }}</button></div><div ref="chart1" class="capacity__chart" /></section>
                <section class="capacity__card"><h4>{{ tab === '整体运输能力' ? '企业区域分布' : '提箱时长分布（预约→提箱）' }} <small>易港通</small></h4><div ref="chart2" class="capacity__chart" /></section>
            </div>
            <section v-if="tab === '效率分析'" class="capacity__card"><h4>平均提箱时长月度趋势 <small>小时</small></h4><div ref="chart3" class="capacity__chart" /></section>
            <section v-else class="capacity__card"><h4>货代/船代企业清单(TOP8) <small>易港通</small><FreightExportButton :count="filtered.length" :columns="['企业名称', '类型', '年业务量']" :rows="filtered" filename="货代船代企业清单" /></h4><div class="capacity__filter">企业名称 <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入关键词" /></div><div class="capacity__table capacity__table--list"><div class="capacity__row capacity__row--head"><span>企业名称</span><span>类型</span><span>年业务量</span></div><div v-for="row in filtered" :key="row[3].id" class="capacity__row capacity__row--click" @click="openDetail(row)"><span>{{ row[0] }}</span><span>{{ row[1] }}</span><span>{{ row[2] }}</span></div><div v-if="!filtered.length" class="capacity__empty">暂无匹配企业</div></div></section>
        </template>
    </div>
</template>
<script>
import FreightExportButton from './FreightExportButton'
import request from '@/utils/request'
import { getPortRecords } from '@/api/screen/freight'
import { getBusinessYear, pickData } from '../../utils'

export default {
    name: 'PortCapacity',
    components: { FreightExportButton },
    data() { return { tab: '整体运输能力', period: '日', keyword: '', selected: null, charts: [], capacity: {}, pickup: {}, agencies: [], efficiency: [], asOfDate: '', version: '', annual: [], partnerRecords: [] } },
    computed: {
        periods() { return this.tab === '整体运输能力' ? ['日'] : ['月'] },
        // 效率统计每月按港区存多条记录，取最新统计日的各港区均值作为全市口径
        latestEfficiency() {
            if (!this.efficiency.length) return {}
            const dates = this.efficiency.map(r => r.recordDate).filter(Boolean).sort()
            const rows = this.efficiency.filter(r => r.recordDate === dates[dates.length - 1])
            return this.aggregateEfficiency(rows)
        },
        stats() {
            if (this.tab !== '整体运输能力') {
                const item = this.latestEfficiency
                return [['单车月均进出港次数', item.avgTrips == null ? '-' : item.avgTrips, '次'], ['平均提箱时长', this.pickup.avgHours == null ? '-' : this.pickup.avgHours, '小时'], ['预约提箱准时率', item.onTimeRate == null ? '-' : item.onTimeRate, '%'], ['堆场倒短平均耗时', item.shuttleMinutes == null ? '-' : item.shuttleMinutes, '分钟']]
            }
            if (!this.version || !this.agencies.length) return [['货代企业数量', '-', '家'], ['船代企业数量', '-', '家'], ['本月新增备案', '-', '家'], ['年业务量过亿企业', '-', '家']]
            const month = this.asOfDate.slice(0, 7)
            return [['货代企业数量', this.agencies.filter(r => r.agencyType === 'freight_agent').length, '家'], ['船代企业数量', this.agencies.filter(r => r.agencyType === 'shipping_agent').length, '家'], ['本月新增备案', month && this.agencies.every(r => r.registeredDate) ? this.agencies.filter(r => r.registeredDate.slice(0, 7) === month).length : '-', '家'], ['年业务量过亿企业', this.agencies.some(r => r.annualVolume == null) ? '-' : this.agencies.filter(r => Number(r.annualVolume) >= 100000000).length, '家']]
        },
        filtered() {
            return this.agencies.filter(r => !this.keyword || String(r.name || '').includes(this.keyword)).slice().sort((a, b) => Number(b.annualVolume || 0) - Number(a.annualVolume || 0)).slice(0, 8).map(r => [r.name || '-', ({ freight_agent: '货代', shipping_agent: '船代' })[r.agencyType] || '-', r.annualVolume == null ? '-' : r.annualVolume, r])
        },
        detailStats() {
            const r = this.selected && this.selected[3] || {}
            return [['企业类型', this.selected ? this.selected[1] : '-'], ['年业务量（TEU）', r.annualVolume == null ? '-' : r.annualVolume], ['从业人数', r.staffCount == null ? '-' : r.staffCount], ['备案日期', r.registeredDate || '-']]
        },
        detailFields() {
            const r = this.selected && this.selected[3] || {}
            return [['企业名称', r.name || '-'], ['企业编码', r.recordCode || '-'], ['所在区县', r.regionName || '-'], ['注册地址', r.address || '-'], ['联系人', r.contact || '-'], ['联系电话', r.phone || '-'], ['主要航线', r.mainRoute || '-']]
        },
        annualRows() { return this.annual.map(r => [String(r.recordDate || '').slice(0, 4), r.annualVolume == null ? '-' : (Number(r.annualVolume) / 10000).toFixed(2), r.yearOnYear == null ? '-' : r.yearOnYear + '%', r.mainRoute || '-']) },
        partners() { return this.partnerRecords.map(r => [r.partnerName || '-', r.partnerType || '-', r.annualVolume == null ? '-' : r.annualVolume, r.cooperationYears == null ? '-' : r.cooperationYears]) }
    },
    async mounted() {
        window.addEventListener('resize', this.resizeCharts)
        const params = { year: getBusinessYear() }
        try {
            const result = await getPortRecords('/v1/freight/port/agencies', params)
            this.agencies = result.records
            this.version = result.meta && result.meta.dataVersion || ''
            this.asOfDate = result.meta && result.meta.asOfDate || ''
            if (this.version) params.dataVersion = this.version
        } catch (err) { console.warn('[甬港畅通] 货代船代查询失败', err) }
        if (this._isDestroyed) return
        Promise.all([
            request({ url: '/v1/freight/port/capacity-details', method: 'get', params }).then(res => { this.capacity = pickData(res) || {} }).catch(err => console.warn('[甬港畅通] 运输能力查询失败', err)),
            request({ url: '/v1/freight/port/pickup-efficiency', method: 'get', params }).then(res => { this.pickup = pickData(res) || {} }).catch(err => console.warn('[甬港畅通] 提箱效率查询失败', err)),
            getPortRecords('/v1/freight/port/efficiency-statistics', params).then(result => { this.efficiency = result.records }).catch(err => console.warn('[甬港畅通] 效率统计查询失败', err))
        ]).then(() => this.$nextTick(this.renderCharts))
    },
    beforeDestroy() { window.removeEventListener('resize', this.resizeCharts); this.disposeCharts() },
    methods: {
        disposeCharts() { this.charts.forEach(chart => chart.dispose()); this.charts = [] },
        // 多条效率记录聚合：数值字段取均值，缺失字段跳过
        aggregateEfficiency(rows) {
            if (!rows || !rows.length) return {}
            const avg = key => {
                const values = rows.map(r => r[key]).filter(v => v != null && v !== '').map(Number).filter(v => !Number.isNaN(v))
                return values.length ? Number((values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(2)) : null
            }
            return { recordDate: rows[0].recordDate, avgTrips: avg('avgTrips'), onTimeRate: avg('onTimeRate'), shuttleMinutes: avg('shuttleMinutes') }
        },
        resizeCharts() { this.charts.forEach(chart => chart.resize()) },
        switchTab(tab) { if (this.tab === tab) return; this.disposeCharts(); this.tab = tab; this.period = tab === '整体运输能力' ? '日' : '月'; this.$nextTick(this.renderCharts) },
        setPeriod(period) { this.period = period; this.disposeCharts(); this.$nextTick(this.renderCharts) },
        async openDetail(row) {
            this.selected = row
            this.annual = []
            this.partnerRecords = []
            this.$emit('detail-change', true)
            const end = this.asOfDate ? new Date(this.asOfDate + 'T00:00:00Z') : null
            if (!end) return
            const start = new Date(Date.UTC(end.getUTCFullYear() - 9, end.getUTCMonth(), end.getUTCDate()))
            end.setUTCDate(end.getUTCDate() + 1)
            const params = { agencyId: row[3].id, dataVersion: this.version, dateFrom: start.toISOString().slice(0, 10), dateTo: end.toISOString().slice(0, 10) }
            const results = await Promise.allSettled([getPortRecords('/v1/freight/port/agency-annual', params), getPortRecords('/v1/freight/port/agency-partners', params)])
            if (this.selected !== row) return
            this.annual = results[0].status === 'fulfilled' ? results[0].value.records.sort((a, b) => String(a.recordDate).localeCompare(String(b.recordDate))) : []
            this.partnerRecords = results[1].status === 'fulfilled' ? results[1].value.records : []
            this.disposeCharts()
            this.$nextTick(() => this.draw('detailChart', this.annualRows.map(r => r[0]), [{ name: '业务量', type: 'bar', data: this.annualRows.map(r => r[1]) }], '万TEU'))
        },
        back() { this.disposeCharts(); this.selected = null; this.$emit('detail-change', false); this.$nextTick(this.renderCharts) },
        draw(ref, labels, series, unit) {
            const el = this.$refs[ref]; if (!el) return
            const chart = this.$Echarts.init(el); this.charts.push(chart)
            chart.setOption({ color: ['#398cff'], title: labels.length ? undefined : { text: '暂无数据', left: 'center', top: 'middle', textStyle: { color: '#94a5bb', fontSize: 12, fontWeight: 'normal' }}, tooltip: { trigger: 'axis' }, grid: { left: 42, right: 12, top: 25, bottom: 36 }, xAxis: { type: 'category', data: labels, axisLabel: { fontSize: 10 }}, yAxis: { type: 'value', name: unit || '' }, series })
        },
        renderCharts() {
            if (this.tab === '整体运输能力') {
                const days = this.capacity.dailyVolumes || []
                this.draw('chart1', days.map(r => r.date), [{ name: '货物重量', type: 'line', data: days.map(r => r.cargoWeight) }], '吨')
                const regions = {}
                this.agencies.forEach(r => { if (r.regionName) regions[r.regionName] = (regions[r.regionName] || 0) + 1 })
                const names = Object.keys(regions)
                this.draw('chart2', names, [{ name: '企业数', type: 'bar', data: names.map(name => regions[name]) }], '家')
            } else {
                // 单车月均进出港趋势：按统计日聚合各港区记录（均值），兼容每月多条记录
                const byDate = {}
                this.efficiency.forEach(r => {
                    if (r.avgTrips == null || !r.recordDate) return
                    (byDate[r.recordDate] = byDate[r.recordDate] || []).push(Number(r.avgTrips))
                })
                const trend = Object.keys(byDate).sort().map(date => ({
                    recordDate: date,
                    avgTrips: Number((byDate[date].reduce((sum, val) => sum + val, 0) / byDate[date].length).toFixed(2))
                }))
                this.draw('chart1', trend.map(r => r.recordDate), [{ name: '单车月均', type: 'line', data: trend.map(r => r.avgTrips) }], '次')
                const buckets = this.pickup.durationBuckets || []
                this.draw('chart2', buckets.map(r => r.bucket), [{ name: '记录数', type: 'bar', data: buckets.map(r => r.count) }], '条')
                const pickupTrend = this.pickup.monthlyAvgTrend || []
                this.draw('chart3', pickupTrend.map(r => r.month), [{ name: '平均提箱时长', type: 'line', data: pickupTrend.map(r => r.avgHours) }], '小时')
            }
        }
    }
}
</script>
<style lang="scss" scoped>
.capacity { max-height: 860px; overflow-y: auto; color: #2d4066; font-size: 12px; padding-right: 5px;
    &__tabs { display: flex; gap: 8px; margin-bottom: 12px; button { border: 1px solid #d4e4f8; border-radius: 5px; background: #f4f8ff; padding: 8px 14px; color: #2d4066; cursor: pointer; &.active { color: #fff; background: #2f80f7; border-color: #2f80f7; } } }
    &__card { background: #fff; border: 1px solid #dbe8f8; border-radius: 7px; padding: 12px; margin-bottom: 12px; h4 { display: flex; align-items: center; gap: 7px; margin: 0 0 10px; font-size: 13px; color: #203455; &::before { content: ''; width: 3px; height: 13px; background: #2f80f7; } small { color: #4776af; font-size: 10px; background: #f2f7ff; border: 1px solid #dbe8f8; padding: 2px 4px; } } }
    &__stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; > div { padding: 12px; background: #f1f7ff; border: 1px solid #bed8ff; border-radius: 5px; } span, strong { display: block; } span { color: #7186a5; margin-bottom: 6px; } strong { color: #1d304f; font-size: 19px; } small { color: #8298b8; font-size: 11px; font-weight: normal; } }
    &__charts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    &__chart { height: 230px; }
    &__segments { text-align: right; button { cursor: pointer; color: #7490b4; background: #fff; border: 1px solid #dbe8f8; padding: 3px 8px; &.active { color: #fff; background: #398cff; } } }
    &__filter { display: flex; gap: 8px; align-items: center; color: #8298b8; margin-bottom: 10px; .el-input { width: 150px; } }
    &__table { max-height: 300px; overflow-y: auto; &--list { max-height: none; overflow: visible; } }
    &__row { display: grid; grid-template-columns: 2fr 1fr 1.5fr; gap: 8px; align-items: center; min-height: 34px; border-bottom: 1px solid #edf2f9; padding: 0 10px; &--four { grid-template-columns: 2fr 1fr 1fr 1.5fr; } &--head { background: #f3f7fd; color: #7892b5; font-weight: 600; } &--click { cursor: pointer; &:hover { background: #edf5ff; } } }
    &__empty { padding: 20px; text-align: center; color: #94a5bb; }
    &__export, &__breadcrumb button { margin-left: auto; border: 1px solid #bed8ff; background: #fff; color: #2f80f7; padding: 4px 10px; border-radius: 4px; cursor: pointer; }
    &__breadcrumb { display: flex; align-items: center; gap: 6px; color: #8298b8; margin-bottom: 12px; }
    &__field--wide { grid-column: span 2; }
    &__fields { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0 12px; > div { padding: 10px 0; border-bottom: 1px dashed #e2ecf9; overflow-wrap: anywhere; } span { color: #8298b8; margin-right: 8px; } }
}
</style>
