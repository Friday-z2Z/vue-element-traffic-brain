<template>
    <div class="capacity-drill" :class="{ 'capacity-drill--enterprise': isEnterpriseList || topic === 'vehicle' || topic === 'ship' || topic === 'practitioner', 'capacity-drill--district': topic === 'enterpriseDistrict' }">
        <template v-if="selected">
            <div class="detail-context">
                <div>当前记录：<strong>{{ selected[0] }}</strong><span>来自 {{ model.title }}</span></div>
                <button type="button" @click="backToList">← 返回上级</button>
            </div>
            <EnterpriseDetail v-if="isEnterpriseList" :row="selected" />
            <VehicleDetail v-else-if="topic === 'vehicle'" :row="selected" />
            <ShipDetail v-else-if="topic === 'ship'" :row="selected" />
            <PersonDetail v-else-if="topic === 'practitioner'" :row="selected" />
            <div v-else class="details"><div v-for="(col, i) in model.table.cols" :key="col"><span>{{ col }}</span><strong>{{ selected[i] }}</strong></div></div>
        </template>
        <div v-else :class="{ 'vehicle-overview': topic === 'vehicle' || topic === 'ship' || topic === 'practitioner' }">
            <p v-if="!isEnterpriseList && topic !== 'vehicle' && topic !== 'ship' && topic !== 'practitioner'" class="analysis">{{ model.analysis }}</p>
            <div class="charts">
                <section v-for="(chart, index) in charts" :key="index" :class="{ wide: chart.kind === 'stats' || isEnterpriseList || (topic === 'vehicle' && chart.title === '排放标准统计(车辆比例)') }">
                    <h4>{{ chart.title }}</h4>
                    <div v-if="chart.kind === 'stats'" class="stats"><div v-for="item in chart.items" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                    <div v-else-if="(topic === 'enterprise' || topic === 'ship' || topic === 'practitioner') && chart.kind === 'pie'" class="enterprise-pie">
                        <div :ref="'chart' + index" class="chart enterprise-pie__chart" />
                        <div class="enterprise-pie__legend"><div v-for="(item, i) in chart.data" :key="item.name"><i :style="{ background: pieColors[i] }" /><span>{{ item.name }}</span><strong v-if="topic !== 'practitioner'">{{ Number(item.value).toLocaleString() }}</strong><em>{{ percent(item.value, chart.data) }}%</em></div></div>
                    </div>
                    <div v-else :ref="'chart' + index" class="chart" />
                </section>
            </div>
            <div class="table-heading"><h4>{{ model.table.title }} <small>共 {{ filtered.length }} 条</small></h4><el-button v-if="isEnterpriseList || topic === 'vehicle' || topic === 'ship' || topic === 'practitioner'" size="mini" type="primary" plain @click="exportRows">导出</el-button></div>
            <div class="filters">
                <label v-for="(filter, i) in model.table.filters" :key="i">{{ filter.label }}
                    <el-input v-if="filter.type === 'search'" v-model="filters[i]" size="mini" clearable :placeholder="filter.placeholder" />
                    <el-select v-else v-model="filters[i]" size="mini"><el-option v-for="option in options(filter)" :key="option" :label="option" :value="option" /></el-select>
                </label>
            </div>
            <el-table :data="filtered" height="280" size="mini" :stripe="!isEnterpriseList && topic !== 'vehicle' && topic !== 'ship' && topic !== 'practitioner'" @row-click="openDetail">
                <el-table-column v-for="(col, i) in model.table.cols" :key="col" :label="col" :prop="String(i)" :min-width="isEnterpriseList ? [220, 150, 200, 90, 100][i] : (topic === 'vehicle' ? [140, 150, 110, 110, 220, 90][i] : (topic === 'ship' ? [150, 120, 120, 70, 70, 220, 90][i] : undefined))" :align="isEnterpriseList && col === '车辆数' ? 'right' : 'left'" show-overflow-tooltip>
                    <template slot-scope="scope"><span v-if="(isEnterpriseList || topic === 'vehicle' || topic === 'ship' || topic === 'practitioner') && (col === '状态' || col === '资格证状态')" class="status" :class="{ busy: scope.row[i] !== '正常' && scope.row[i] !== '即将到期', warn: scope.row[i] === '即将到期' }">{{ scope.row[i] }}</span><template v-else>{{ scope.row[i] }}</template></template>
                </el-table-column>
                <el-table-column v-if="!isEnterpriseList && topic !== 'vehicle' && topic !== 'ship' && topic !== 'practitioner'" label="操作" width="65"><template slot-scope="scope"><el-button type="text" @click.stop="openDetail(scope.row)">详情</el-button></template></el-table-column>
            </el-table>
        </div>
    </div>
</template>
<script>
import * as echarts from 'echarts'
import data from './capacityData.json'
import EnterpriseDetail from './EnterpriseDetail'
import VehicleDetail from './VehicleDetail'
import ShipDetail from './ShipDetail'
import PersonDetail from './PersonDetail'
const indexes = { enterprise: 0, vehicle: 1, ship: 2, practitioner: 3, enterpriseDistrict: 4 }
export default {
    components: { EnterpriseDetail, VehicleDetail, ShipDetail, PersonDetail },
    props: { topic: { type: String, required: true }},
    data() { return { filters: {}, selected: null, instances: [], pieColors: ['#3284f8', '#2166cc', '#06a9bb', '#6664ef', '#4487f7', '#50bf75'] } },
    computed: {
        isEnterpriseList() { return ['enterprise', 'enterpriseDistrict'].includes(this.topic) },
        model() { return data[indexes[this.topic]] },
        charts() { return (this.model.stats ? [this.model.stats] : []).concat(this.model.charts || []) },
        filtered() { return this.model.table.rows.filter(row => (this.model.table.filters || []).every((f, i) => { const value = this.filters[i]; if (!value || value.indexOf('全部') === 0) return true; if (f.type === 'search') return String(row[f.col]).includes(value); if (f.type === 'band') { const band = f.bands.find(b => b[0] === value); const n = Number(row[f.col]); return band && (band[1] == null || n >= band[1]) && (band[2] == null || n <= band[2]) } return String(row[f.col]) === value })) }
    },
    watch: { selected(value) { if (!value) this.draw() } },
    mounted() { if (this.isEnterpriseList || this.topic === 'vehicle' || this.topic === 'ship' || this.topic === 'practitioner') (this.model.table.filters || []).forEach((filter, index) => { if (filter.type !== 'search') this.$set(this.filters, index, this.options(filter)[0]) }); this.draw() },
    beforeDestroy() { this.dispose() },
    methods: {
        percent(value, rows) { const total = rows.reduce((sum, item) => sum + Number(item.value), 0); return total ? (Number(value) / total * 100).toFixed(1) : '0.0' },
        exportRows() {
            const escape = value => '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"'
            const csv = [this.model.table.cols, ...this.filtered].map(row => row.map(escape).join(',')).join('\r\n')
            const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a'); link.href = url; link.download = this.model.table.title + '.csv'; link.click(); URL.revokeObjectURL(url)
        },
        options(f) { return f.options || (f.bands || []).map(b => b[0]) },
        backToList() { this.selected = null; this.$emit('detail-change', false) },
        openDetail(row) { this.selected = row; this.dispose(); this.$emit('detail-change', true) },
        dispose() { this.instances.forEach(c => c.dispose()); this.instances = [] },
        draw() { this.$nextTick(() => { this.dispose(); this.charts.forEach((c, i) => { const el = this.$refs['chart' + i]; if (!el || !el[0]) return; const chart = echarts.init(el[0]); this.instances.push(chart); const pie = c.kind === 'pie'; const enterprisePie = pie && (this.topic === 'enterprise' || this.topic === 'ship' || this.topic === 'practitioner'); const emissionPie = this.topic === 'vehicle' && c.title === '排放标准统计(车辆比例)'; const vehiclePie = this.topic === 'vehicle' && c.title === '车辆分类占比(实体口径)'; const total = pie ? c.data.reduce((sum, item) => sum + Number(item.value), 0) : 0; chart.setOption({ color: (enterprisePie || emissionPie) ? this.pieColors : ['#3284f8', '#ff9f36', '#20b99c', '#8d6cf5', '#68b2fa'], title: enterprisePie || emissionPie || vehiclePie ? { text: emissionPie || this.topic === 'practitioner' ? '100%' : total.toLocaleString(), subtext: this.topic === 'practitioner' ? '' : (enterprisePie || vehiclePie ? '合计' : ''), left: 'center', top: '40%', textStyle: { color: '#15243d', fontSize: 22 }, subtextStyle: { color: '#8ca0bb' }, itemGap: 4 } : undefined, tooltip: { trigger: pie ? 'item' : 'axis' }, legend: { show: !enterprisePie && !emissionPie && this.topic !== 'enterpriseDistrict' && this.topic !== 'ship' && this.topic !== 'practitioner' && (this.topic !== 'vehicle' || pie), bottom: 0, type: 'scroll' }, grid: { left: ['vehicle', 'practitioner'].includes(this.topic) ? 65 : 45, right: 20, top: 20, bottom: 55 }, xAxis: pie ? undefined : { type: 'category', data: c.x, axisLabel: { interval: 0, rotate: ['enterpriseDistrict', 'vehicle', 'ship', 'practitioner'].includes(this.topic) ? 0 : 20 }}, yAxis: pie ? undefined : { type: 'value', scale: this.topic === 'vehicle' && c.kind === 'line' }, series: pie ? [{ type: 'pie', radius: (enterprisePie || emissionPie) ? ['55%', '78%'] : ['42%', '70%'], label: enterprisePie ? { show: false } : (emissionPie ? { show: true, position: 'outside', color: '#526d91', formatter: '{b}\n{d}%' } : undefined), labelLine: enterprisePie ? { show: false } : (emissionPie ? { show: true } : undefined), data: c.data }] : (c.series || []).map(s => ({ name: s.name, type: s.type || (c.kind === 'line' ? 'line' : 'bar'), barMaxWidth: ['enterpriseDistrict', 'vehicle'].includes(this.topic) ? 24 : undefined, itemStyle: s.color ? { color: s.color } : undefined, lineStyle: s.color ? { color: s.color } : undefined, areaStyle: c.kind === 'line' && this.topic === 'vehicle' ? { opacity: 0.12 } : undefined, data: s.data })) }) }) }) }
    }
}
</script>
<style lang="scss" scoped>
.capacity-drill { color: #304769; .analysis { line-height: 1.7; color: #6d809b; font-size: 13px; } h4 { margin: 12px 0; color: #294770; } h4 small { color: #8ca0b9; font-weight: normal; } }
.charts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; section { background: #f6faff; border: 1px solid #e2edfb; border-radius: 6px; padding: 4px 12px; min-width: 0; } .wide { grid-column: 1 / -1; } }
.chart { height: 220px; } .stats { display: flex; flex-wrap: wrap; gap: 10px; padding-bottom: 10px; div { flex: 1; min-width: 120px; background: white; padding: 12px; } span, strong { display: block; } span { font-size: 12px; color: #8193ab; } strong { color: #2e80f6; font-size: 20px; margin-top: 7px; } small { font-size: 12px; margin-left: 4px; } }
.filters { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; label { display: flex; align-items: center; gap: 5px; font-size: 12px; } .el-input, .el-select { width: 130px; } }
.detail-context { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 12px; color: #8da4c3; font-size: 12px; strong { color: #496587; font-weight: 600; } span { margin-left: 10px; } button { padding: 4px 10px; border: 0; background: transparent; color: #2e80f6; cursor: pointer; white-space: nowrap; } }
.table-heading { display: flex; align-items: center; justify-content: space-between; }
.capacity-drill--enterprise {
    .charts section { background: #fff; border-color: #d7e5f9; }
    .stats div { background: #f0f6ff; border: 1px solid #bbd4ff; border-radius: 4px; }
    .stats strong { color: #1c2e49; }
    h4::before { content: ''; display: inline-block; width: 3px; height: 14px; background: #3988ff; margin-right: 8px; vertical-align: -2px; }
    .filters { padding: 10px; margin: 0; border: 1px solid #e3edfa; border-bottom: 0; background: #fff; }
    .el-table { cursor: pointer; }
    .vehicle-overview .wide .chart { height: 320px; }
    ::v-deep .el-table th { background: #f5f9ff !important; color: #849cbd; border-bottom: 1px solid #d5e4f8; }
    ::v-deep .el-table td.el-table__cell { border-bottom: 1px solid #edf2f9; }
}
.vehicle-overview { max-height: 800px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; }
.vehicle-overview .chart { height: 280px; }
.capacity-drill--district .chart { height: 320px; }
.enterprise-pie { display: flex; align-items: center; min-height: 280px; }
.enterprise-pie__chart { width: 55%; height: 260px; }
.enterprise-pie__legend { flex: 1; padding: 0 20px; font-size: 12px; div { display: flex; align-items: center; gap: 7px; margin: 12px 0; } i { width: 9px; height: 9px; border-radius: 2px; } span { flex: 1; } strong { color: #253752; font-weight: normal; } em { color: #879dbb; width: 45px; text-align: right; font-style: normal; } }
.status { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.busy { color: #8295ad; background: #eff3f8; } &.warn { color: #d98221; background: #fff1df; } }
.details { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: #dbe8f8; div { background: #f6faff; padding: 15px; display: flex; justify-content: space-between; } }
</style>
