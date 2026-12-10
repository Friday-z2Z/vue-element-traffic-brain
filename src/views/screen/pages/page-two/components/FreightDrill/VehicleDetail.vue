<template>
    <div class="vehicle-detail">
        <section><h4>车辆基础信息 <small>运政 · 营运车辆库 日更新</small></h4>
            <div class="kpis"><div v-for="item in kpis" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
            <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
        </section>
        <section><h4>近 12 个月本车运单量（单）</h4><div ref="trend" class="trend" /></section>
        <section v-for="table in tables" :key="table.title"><div class="heading"><h4>{{ table.title }}</h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div>
            <el-table :data="table.rows" size="mini"><el-table-column v-for="(column, i) in table.columns" :key="column" :label="column" :prop="String(i)" show-overflow-tooltip><template slot-scope="scope"><span v-if="column === '状态'" class="badge" :class="{ warn: ['运输中', '已接单', '即将到期'].includes(scope.row[i]) }">{{ scope.row[i] }}</span><template v-else>{{ scope.row[i] }}</template></template></el-table-column></el-table>
        </section>
    </div>
</template>
<script>
import * as echarts from 'echarts'
export default {
    props: { row: { type: Array, required: true }},
    data() { return { chart: null } },
    computed: {
        seed() { return Array.from(this.row[0]).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 100000, 7) },
        load() { return (18 + this.seed % 220 / 10).toFixed(1) },
        kpis() { return [{ label: '核定载质量', value: this.load, unit: '吨' }, { label: '本月运单', value: 20 + this.seed % 120, unit: '单' }, { label: '行驶里程', value: 1800 + this.seed % 9000, unit: '公里' }, { label: '营运状态', value: this.row[5], unit: '' }] },
        fields() { return [{ label: '车牌号', value: this.row[0] }, { label: '车辆类型', value: this.row[1] }, { label: '所属企业', value: this.row[4] }, { label: '道路运输证号', value: '浙交运管甬' + (100000 + this.seed) }, { label: '车辆识别代号', value: 'LNV' + (10000000 + this.seed) + 'A' }, { label: '核定载质量', value: this.load + ' 吨' }, { label: '燃料类型', value: '柴油' }, { label: '注册日期', value: '2021-06-15' }, { label: '年审有效期', value: '2026-12-31' }, { label: '卫星定位装置', value: '已安装（正常）' }, { label: '营运状态', value: this.row[5] }, { label: '数据更新', value: '2026-11-11 08:00' }] },
        tables() {
            return [
                { title: '近期运单', columns: ['运单号', '起运地', '目的地', '载重', '状态'], rows: ['上海市', '杭州市', '苏州市', '合肥市', '金华市', '上海市'].map((city, i) => ['NB' + String(10000000 + this.seed + i), this.row[2], city, (Number(this.load) * (0.65 + i * 0.04)).toFixed(1) + ' 吨', ['已完成', '运输中', '已完成', '已接单', '已完成', '已完成'][i]]) },
                { title: '证件与年审', columns: ['证件类型', '编号', '有效期', '状态'], rows: ['道路运输证', '行驶证', '年审合格证', '北斗入网证明', '保险单', '车辆检验报告'].map((name, i) => [name, 'ZH' + (100000 + this.seed + i), '2026-12-31', i === 5 ? '即将到期' : '有效']) }
            ]
        }
    },
    mounted() { this.chart = echarts.init(this.$refs.trend); this.chart.setOption({ grid: { left: 45, right: 20, top: 20, bottom: 30 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10'], axisLabel: { color: '#8aa2c2' }}, yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: '#edf3fb' }}, axisLabel: { color: '#8aa2c2' }}, series: [{ type: 'line', data: [30, 27, 34, 31, 29, 35, 32, 37, 36, 40, 34, 39].map(v => v + this.seed % 8), lineStyle: { color: '#3287ff' }, itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.2)' }}] }) },
    beforeDestroy() { if (this.chart) this.chart.dispose() },
    methods: { exportTable(table) { const csv = [table.columns, ...table.rows].map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = this.row[0] + '-' + table.title + '.csv'; link.click(); URL.revokeObjectURL(url) } }
}
</script>
<style lang="scss" scoped>
.vehicle-detail { max-height: 770px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; color: #263b5b; section { background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; padding: 4px 14px 12px; margin-bottom: 12px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #7c9cc4; font-weight: normal; font-size: 11px; margin-left: 8px; } }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; div { background: #eff6ff; border: 1px solid #bcd6ff; border-radius: 4px; padding: 10px; } span, strong { display: block; } span { color: #7890ae; font-size: 12px; } strong { margin-top: 7px; font-size: 19px; } small { margin-left: 4px; color: #8da7c7; font-size: 12px; } }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 16px; margin-top: 10px; div { display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 10px 0; border-top: 1px dashed #e4edfa; font-size: 12px; } span { color: #8197b4; flex-shrink: 0; } strong { color: #20324c; overflow-wrap: anywhere; } }
.trend { height: 200px; } .heading { display: flex; align-items: center; justify-content: space-between; } .badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.warn { color: #d98221; background: #fff1df; } }
</style>
