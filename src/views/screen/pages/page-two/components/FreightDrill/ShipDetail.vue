<template>
    <div class="ship-detail">
        <section><h4>船舶档案 <small>海事 + 港航 · 船舶库 日更新</small></h4>
            <div class="kpis"><div v-for="item in kpis" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
            <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
        </section>
        <section><h4>近 12 个月单航次货量（吨）</h4><div ref="trend" class="trend" /></section>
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
        gt() { return Number(this.row[3]) || 0 },
        dwt() { return Math.round(this.gt * 1.65) },
        age() { return parseInt(this.row[4], 10) || 0 },
        teu() { return this.row[1] === '集装箱船' ? Math.max(1, Math.round(this.gt / 14)) : 0 },
        cargo() { return Math.max(1, Math.round(this.dwt * 0.9)) },
        kpis() { return [{ label: '总吨', value: this.gt, unit: 'GT' }, { label: '载重吨', value: this.dwt, unit: 'DWT' }, { label: '箱位', value: this.teu || '—', unit: this.teu ? 'TEU' : '' }, { label: '船龄', value: this.age, unit: '年' }] },
        fields() { return [{ label: '船名', value: this.row[0] }, { label: '船舶识别号', value: 'CN' + (10000000 + this.seed) }, { label: '船籍港', value: '宁波' }, { label: '船舶类型', value: this.row[1] }, { label: '总吨 / 载重吨', value: this.gt + ' GT / ' + this.dwt + ' DWT' }, { label: '箱位', value: this.teu ? this.teu + ' TEU' : '—' }, { label: '船长 / 型宽', value: Math.round(6.2 * Math.cbrt(this.gt)) + ' × ' + Math.max(1, Math.round(Math.cbrt(this.gt))) + ' 米' }, { label: '建造年份（船龄）', value: (2026 - this.age) + ' 年（' + this.age + ' 年）' }, { label: '所有人', value: this.row[5] }, { label: '经营人', value: this.row[5] }, { label: '船舶状态', value: this.row[6] }, { label: '营运证有效期', value: '2026-12-31' }, { label: '数据更新', value: '2026-11-11 08:00' }] },
        tables() {
            const values = [this.gt, this.dwt, this.teu, this.age, 15.9, this.cargo]
            const comparison = ['总吨(GT)', '载重吨(DWT)', '箱位(TEU)', '船龄(年)', '航速(节)', '单航次货量(吨)'].map((name, i) => { const v = values[i]; if (!v) return [name, '—', '—', '—']; const avg = Math.max(1, Math.round(v * 1.05)); return [name, v, avg, ((v / avg - 1) * 100).toFixed(1) + '%'] })
            return [
                { title: '同型对比', columns: ['指标', '本船', '同型均值', '对比'], rows: comparison },
                { title: '近期航次', columns: ['航次', '起运港', '目的港', '载货量', '状态'], rows: ['宁波舟山港', '上海港', '太仓港', '厦门港', '宁波舟山港', '福州港'].map((port, i) => ['H2026' + (101 + i + this.seed % 88), port, ['广州港', '青岛港', '天津港', '福州港', '上海港', '厦门港'][i], Math.round(this.cargo * (0.9 + i * 0.01)) + ' 吨', ['已完成', '在航', '已完成', '待靠泊', '已完成', '已完成'][i]]) },
                { title: '船舶证书', columns: ['证书', '编号', '发证机关', '有效期'], rows: ['船舶营运证', '船舶检验证书', '国籍证书', '载重线证书', '安全管理证书', '防油污证书'].map((name, i) => [name, 'CB' + (100000 + this.seed + i), ['宁波市港航管理局', '中国船级社', '宁波海事局'][i % 3], '2026-12-31']) }
            ]
        }
    },
    mounted() { this.chart = echarts.init(this.$refs.trend); this.chart.setOption({ grid: { left: 45, right: 20, top: 20, bottom: 30 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10'], axisLabel: { color: '#8aa2c2' }}, yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: '#edf3fb' }}, axisLabel: { color: '#8aa2c2' }}, series: [{ type: 'line', data: [0.95, 0.9, 1, 0.96, 0.94, 1, 0.96, 0.93, 1, 0.97, 0.94, 1].map(v => Math.round(this.cargo * v)), lineStyle: { color: '#3287ff' }, itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.2)' }}] }) },
    beforeDestroy() { if (this.chart) this.chart.dispose() },
    methods: { exportTable(table) { const csv = [table.columns, ...table.rows].map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = this.row[0] + '-' + table.title + '.csv'; link.click(); URL.revokeObjectURL(url) } }
}
</script>
<style lang="scss" scoped>
.ship-detail { max-height: 770px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; color: #263b5b; section { background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; padding: 4px 14px 12px; margin-bottom: 12px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #7c9cc4; font-weight: normal; font-size: 11px; margin-left: 8px; } }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; div { background: #eff6ff; border: 1px solid #bcd6ff; border-radius: 4px; padding: 10px; } span, strong { display: block; } span { color: #7890ae; font-size: 12px; } strong { margin-top: 7px; font-size: 19px; } small { margin-left: 4px; color: #8da7c7; font-size: 12px; } }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 16px; margin-top: 10px; div { display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 10px 0; border-top: 1px dashed #e4edfa; font-size: 12px; } span { color: #8197b4; flex-shrink: 0; } strong { color: #20324c; overflow-wrap: anywhere; } }
.trend { height: 200px; } .heading { display: flex; align-items: center; justify-content: space-between; } .badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.warn { color: #d98221; background: #fff1df; } }
</style>
