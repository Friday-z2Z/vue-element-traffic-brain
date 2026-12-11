<template>
    <div class="warning-drill">
        <template v-if="selected">
            <div class="warning-drill__breadcrumb">当前记录：<strong>{{ selected[0] }}</strong><span> · 来自 预警清单</span><button type="button" @click="back">← 返回上级</button></div>
            <section class="warning-drill__card">
                <h4>{{ isHeat ? '监测区域信息' : '预警信息' }} <small>集卡聚集预警数据</small></h4>
                <div class="warning-drill__stats"><div v-for="item in stats" :key="item[0]"><span>{{ item[0] }}</span><strong>{{ item[1] }}</strong></div></div>
                <div class="warning-drill__fields"><div v-for="item in fields" :key="item[0]" :class="{ 'warning-drill__field--wide': item[2] }"><span>{{ item[0] }}</span><b>{{ item[1] }}</b></div></div>
            </section>
            <section class="warning-drill__card"><h4>近 7 日聚集预警（次）</h4><div v-if="detailCounts.length || !detailLoaded" ref="chart" class="warning-drill__chart" /><Empty v-else icon-hide auto description="暂无数据" /></section>
        </template>
        <section v-for="section in sections" :key="section.title" class="warning-drill__card">
            <h4>{{ section.title }} <small v-if="!selected">{{ section.source }}</small><small v-if="!selected">共 {{ section.kind === 'warning' ? (total == null ? '-' : total) : visibleRows(section).length }} 条</small><button class="warning-drill__export" type="button" @click="exportRows(section)">导出</button></h4>
            <div v-if="!selected" class="warning-drill__filter">{{ section.filter }} <el-input v-model.trim="keywords[section.kind]" size="mini" clearable placeholder="筛选当前页" /></div>
            <div class="warning-drill__row warning-drill__row--head" :style="grid(section)"><span v-for="col in section.columns" :key="col">{{ col }}</span></div>
            <div v-for="(row, rowIndex) in visibleRows(section)" :key="rowIndex" class="warning-drill__row" :class="{ 'warning-drill__row--click': !selected }" :style="grid(section)" @click="!selected && openDetail(section.kind, row)"><span v-for="(cell, index) in row.slice(0, section.columns.length)" :key="index"><i v-if="section.badge === index" class="warning-drill__badge" :class="badgeClass(cell)">{{ cell }}</i><template v-else>{{ cell }}</template></span></div>
            <div v-if="!visibleRows(section).length" class="warning-drill__empty">暂无匹配数据</div>
            <el-pagination v-if="section.kind === 'warning' && total > pageSize" layout="prev, pager, next" :current-page="page" :page-size="pageSize" :total="total" @current-change="changePage" />
        </section>
    </div>
</template>
<script>
import Empty from '@/components/Empty'
import { getGatheringAlerts, getPortRecords } from '@/api/screen/freight'
import { getBusinessYear, pickData } from '../../utils'

const STATUS = { pending: '待处置', processing: '处理中', disposed: '已处置' }
export default {
    name: 'PortWarning',
    components: { Empty },
    data() { return { selected: null, kind: '', keywords: { warning: '', heat: '' }, chart: null, alerts: [], dailyCounts: [], detailCounts: [], heatZones: [], version: '', page: 1, pageSize: 20, total: null, detailLoaded: true } },
    computed: {
        isHeat() { return this.kind === 'heat' },
        stats() { const r = this.selected || []; const raw = r[4] || {}; return [['聚集车辆数', raw.vehicleCount == null ? '-' : `${raw.vehicleCount} 辆`], ['处置状态', STATUS[raw.status] || raw.status || '-'], ['关联企业', raw.enterpriseName || '-'], ['持续时长', raw.durationMinutes == null ? '-' : `${raw.durationMinutes} 分钟`]] },
        fields() { const r = (this.selected && this.selected[4]) || {}; return [['预警编号', r.recordCode || '-'], ['预警区域', r.location || '-'], ['车牌号', r.plateNo || '-'], ['所属区县', r.regionName || '-'], ['关联企业', r.enterpriseName || '-', true], ['触发时间', r.triggeredAt || '-'], ['处置状态', STATUS[r.status] || r.status || '-']] },
        sections() {
            if (this.selected) return []
            return [{ kind: 'warning', title: '集卡聚集预警', source: '集卡聚集预警数据', filter: '区域', columns: ['区域', '聚集车辆数', '关联企业', '处置状态'], rows: this.alerts.map(r => [r.location || r.regionName || '-', r.vehicleCount == null ? '-' : r.vehicleCount, r.enterpriseName || '-', STATUS[r.status] || r.status || '-', r]), widths: '2fr 1fr 2.5fr 1fr', badge: 3 }, { kind: 'heat', title: '聚集热力监测区域', source: '热力数据', filter: '监测区域', columns: ['监测区域', '聚集车辆数', '热力等级'], rows: this.heatZones.map(r => [r.name || '-', r.vehicleCount == null ? '-' : r.vehicleCount, ({ high: '高', medium: '中', low: '低' })[r.heatLevel] || '-', '-', r]), widths: '3fr 1fr 1.5fr', badge: 2 }]
        }
    },
    created() { this.loadAlerts(); this.loadHeat() },
    beforeDestroy() { this.destroyChart() },
    methods: {
        loadAlerts() {
            getGatheringAlerts({ year: getBusinessYear(), page: this.page, pageSize: this.pageSize }).then(res => { const data = pickData(res); this.alerts = data && data.list || []; this.dailyCounts = data && data.dailyCounts || []; this.total = data && data.total != null ? data.total : null; this.version = res.meta && res.meta.dataVersion || '' }).catch(err => { this.alerts = []; this.total = null; console.warn('[甬港畅通] 预警查询失败', err) })
        },
        async loadHeat() { try { const result = await getPortRecords('/v1/freight/port/heat-zones', { year: getBusinessYear() }); this.heatZones = result.records.map(row => ({ ...row, dataVersion: result.meta && result.meta.dataVersion })) } catch (err) { this.heatZones = []; console.warn('[甬港畅通] 热力区域查询失败', err) } },
        changePage(page) { this.page = page; this.loadAlerts() },
        visibleRows(section) { const keyword = section.kind ? this.keywords[section.kind] : ''; return section.rows.filter(row => String(row[0]).includes(keyword)) },
        grid(section) { return { gridTemplateColumns: section.widths || 'repeat(4, minmax(0, 1fr))' } },
        badgeClass(value) { return { 'is-mid': value === '处理中' || value === '待处置', 'is-low': value === '已处置' } },
        async openDetail(kind, row) {
            this.kind = kind; this.selected = row; this.detailCounts = []; this.detailLoaded = false; this.$emit('detail-change', '集卡聚集预警详情')
            const raw = row[4] || {}
            if (!raw.location) { this.detailLoaded = true; return }
            try {
                const params = { year: getBusinessYear(), location: raw.location, page: 1, pageSize: 1 }
                if (raw.dataVersion || this.version) params.dataVersion = raw.dataVersion || this.version
                const response = await getGatheringAlerts(params)
                if (this.selected !== row) return
                this.detailCounts = (pickData(response) || {}).dailyCounts || []
                this.$nextTick(() => { this.$el.scrollTop = 0; this.drawChart() })
            } catch (err) { console.warn('[甬港畅通] 地点预警趋势查询失败', err) } finally { if (this.selected === row) this.detailLoaded = true }
        },
        back() { this.destroyChart(); this.selected = null; this.kind = ''; this.$emit('detail-change', '') },
        destroyChart() { if (this.chart) this.chart.dispose(); this.chart = null; window.removeEventListener('resize', this.resizeChart) },
        resizeChart() { if (this.chart) this.chart.resize() },
        drawChart() { if (!this.$refs.chart || !this.detailCounts.length) return; this.chart = this.$Echarts.init(this.$refs.chart); window.addEventListener('resize', this.resizeChart); this.chart.setOption({ tooltip: { trigger: 'axis' }, grid: { left: 38, right: 12, top: 18, bottom: 30 }, xAxis: { type: 'category', data: this.detailCounts.map(r => r.date) }, yAxis: { type: 'value' }, series: [{ type: 'line', data: this.detailCounts.map(r => r.count) }] }) },
        exportRows(section) { const csv = [section.columns, ...this.visibleRows(section).map(row => row.slice(0, section.columns.length))].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = section.title + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }
    }
}
</script>
<style lang="scss" scoped>
.warning-drill { max-height: 860px; overflow-y: auto; padding-right: 5px; color: #2d4066; font-size: 12px;
    &__breadcrumb { display: flex; align-items: center; gap: 6px; margin-bottom: 12px; color: #8298b8; button { margin-left: auto; border: 1px solid #bed8ff; background: #fff; color: #2f80f7; padding: 4px 10px; border-radius: 4px; cursor: pointer; } }
    &__card { background: #fff; border: 1px solid #dbe8f8; border-radius: 7px; padding: 12px; margin-bottom: 12px; h4 { display: flex; align-items: center; gap: 7px; margin: 0 0 10px; font-size: 13px; color: #203455; &::before { content: ''; width: 3px; height: 13px; background: #2f80f7; } small { color: #4776af; font-size: 10px; background: #f2f7ff; border: 1px solid #dbe8f8; padding: 2px 4px; } } }
    &__stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; > div { padding: 12px; background: #f1f7ff; border: 1px solid #bed8ff; border-radius: 5px; } span, strong { display: block; } span { color: #7186a5; margin-bottom: 6px; } strong { font-size: 18px; color: #1d304f; } }
    &__fields { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0 12px; > div { padding: 10px 0; border-bottom: 1px dashed #e2ecf9; overflow-wrap: anywhere; } span { color: #8298b8; margin-right: 8px; } }
    &__field--wide { grid-column: span 2; }
    &__chart { height: 200px; }
    &__filter { display: flex; gap: 8px; align-items: center; color: #8298b8; margin-bottom: 10px; .el-input { width: 150px; } }
    &__row { display: grid; gap: 8px; align-items: center; min-height: 36px; border-bottom: 1px solid #edf2f9; padding: 0 10px; span { overflow-wrap: anywhere; } &--head { background: #f3f7fd; color: #7892b5; font-weight: 600; } &--click { cursor: pointer; &:hover { background: #edf5ff; } } }
    &__badge { display: inline-block; min-width: 36px; padding: 2px 7px; text-align: center; border-radius: 12px; background: #eef2f8; color: #6d80a0; font-style: normal; &.is-high { color: #d54b4b; background: #fdecec; } &.is-mid { color: #d67e19; background: #fff1e1; } &.is-low { color: #159e75; background: #e7f6f0; } }
    &__export { margin-left: auto; border: 1px solid #bed8ff; background: #fff; color: #2f80f7; padding: 4px 10px; border-radius: 4px; cursor: pointer; }
    &__empty { padding: 20px; text-align: center; color: #94a5bb; }
}
</style>
