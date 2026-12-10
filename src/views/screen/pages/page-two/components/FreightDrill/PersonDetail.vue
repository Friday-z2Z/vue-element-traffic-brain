<template>
    <div class="person-detail">
        <section><h4>从业人员信息 <small>运政 · 从业资格库 日更新</small></h4>
            <div class="kpis"><div v-for="item in kpis" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
            <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
        </section>
        <section><h4>近 12 个月作业量（单）</h4><div ref="trend" class="trend" /></section>
        <section v-for="table in tables" :key="table.title"><div class="heading"><h4>{{ table.title }}</h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div>
            <el-table :data="table.rows" size="mini"><el-table-column v-for="(column, i) in table.columns" :key="column" :label="column" :prop="String(i)" show-overflow-tooltip><template slot-scope="scope"><span v-if="column === '状态'" class="badge" :class="{ warn: ['作业中', '待派'].includes(scope.row[i]) }">{{ scope.row[i] }}</span><template v-else>{{ scope.row[i] }}</template></template></el-table-column></el-table>
        </section>
    </div>
</template>
<script>
import * as echarts from 'echarts'
export default {
    props: { row: { type: Array, required: true }},
    data() { return { chart: null } },
    computed: {
        seed() { return Array.from(this.row[0] + this.row[1]).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 100000, 7) },
        years() { return 2 + this.seed % 23 },
        workCount() { return 60 + this.seed % 1500 },
        qualification() { return this.row[2] === '驾驶员' ? '道路货运驾驶员' : this.row[2] },
        kpis() { return [{ label: '从业年限', value: this.years, unit: '年' }, { label: '资格类别', value: this.qualification, unit: '' }, { label: '近 12 月作业', value: this.workCount, unit: '单' }, { label: '从业状态', value: '在岗', unit: '' }] },
        fields() { return [{ label: '姓名', value: this.row[0] }, { label: '身份证号', value: '3302********' + String(1000 + this.seed % 9000) }, { label: '从业资格证号', value: 'JY-' + (100000 + this.seed) }, { label: '资格类别', value: this.qualification }, { label: '所属企业', value: this.row[1] }, { label: '联系电话', value: '133****' + String(1000 + this.seed % 9000) }, { label: '初次领证', value: '2018-04-10' }, { label: '证件有效期', value: '2026-12-31' }, { label: '继续教育', value: '已完成（2026）' }, { label: '从业状态', value: '在岗' }, { label: '数据更新', value: '2026-11-11 08:00' }] },
        tables() {
            return [
                { title: '近期作业 / 值乘记录', columns: ['日期', '所属企业', '任务单号', '时长', '状态'], rows: ['08', '01', '05', '09', '02', '06'].map((day, i) => ['2026-11-' + day, this.row[1], 'YD' + (1000000 + this.seed + i), (3 + (this.seed + i * 17) % 70 / 10).toFixed(1) + ' h', ['已完成', '作业中', '已完成', '待派', '已完成', '已完成'][i]]) },
                { title: '培训与考核', columns: ['时间', '培训项目', '学时', '结果'], rows: ['安全教育培训', '危险货物应急处置', '继续教育', '年度考核', '消防演练', '法规培训'].map((name, i) => ['2026-09-' + String(10 + i), name, 4 + (this.seed + i * 3) % 20, '合格']) }
            ]
        }
    },
    mounted() { this.chart = echarts.init(this.$refs.trend); this.chart.setOption({ grid: { left: 45, right: 20, top: 20, bottom: 30 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10'], axisLabel: { color: '#8aa2c2' }}, yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: '#edf3fb' }}, axisLabel: { color: '#8aa2c2' }}, series: [{ type: 'line', data: [0.92, 0.85, 0.8, 0.91, 0.87, 1, 0.94, 0.89, 1.02, 0.97, 1.02, 0.9].map(v => Math.max(3, Math.round(this.workCount * v / 12))), lineStyle: { color: '#3287ff' }, itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.2)' }}] }) },
    beforeDestroy() { if (this.chart) this.chart.dispose() },
    methods: { exportTable(table) { const csv = [table.columns, ...table.rows].map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = this.row[0] + '-' + table.title + '.csv'; link.click(); URL.revokeObjectURL(url) } }
}
</script>
<style lang="scss" scoped>
.person-detail { max-height: 770px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; color: #263b5b; section { background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; padding: 4px 14px 12px; margin-bottom: 12px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #7c9cc4; font-weight: normal; font-size: 11px; margin-left: 8px; } }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; div { background: #eff6ff; border: 1px solid #bcd6ff; border-radius: 4px; padding: 10px; } span, strong { display: block; } span { color: #7890ae; font-size: 12px; } strong { margin-top: 7px; font-size: 19px; } small { margin-left: 4px; color: #8da7c7; font-size: 12px; } }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 16px; margin-top: 10px; div { display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 10px 0; border-top: 1px dashed #e4edfa; font-size: 12px; } span { color: #8197b4; flex-shrink: 0; } strong { color: #20324c; overflow-wrap: anywhere; } }
.trend { height: 200px; } .heading { display: flex; align-items: center; justify-content: space-between; } .badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.warn { color: #d98221; background: #fff1df; } }
</style>
