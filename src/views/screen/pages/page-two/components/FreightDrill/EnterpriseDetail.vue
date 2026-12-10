<template>
    <div class="enterprise-detail">
        <section>
            <h4>企业基础信息 <small>运政 + 易港通 · 企业库  日更新</small></h4>
            <div class="kpis"><div v-for="item in kpis" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
            <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
        </section>
        <section><h4>近 12 个月运单量（单）</h4><div ref="trend" class="trend" /></section>
        <section v-for="table in tables" :key="table.title">
            <div class="heading"><h4>{{ table.title }}</h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div>
            <el-table :data="table.rows" size="mini">
                <el-table-column v-for="(column, index) in table.columns" :key="column" :label="column" :prop="String(index)" show-overflow-tooltip>
                    <template slot-scope="scope"><span v-if="column === '状态'" class="badge" :class="{ warn: scope.row[index] === '年审临期', bad: scope.row[index] === '停运整改' }">{{ scope.row[index] }}</span><template v-else>{{ scope.row[index] }}</template></template>
                </el-table-column>
            </el-table>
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
        staff() { return Math.round(Number(this.row[3]) * 1.4) + 12 },
        orders() { return 1200 + this.seed % 6000 },
        kpis() { return [{ label: '货运车辆', value: this.row[3], unit: '辆' }, { label: '从业人员', value: this.staff, unit: '人' }, { label: '本月运单', value: this.orders, unit: '单' }, { label: '质量信誉', value: 'AAA', unit: '级' }] },
        fields() {
            return [
                { label: '企业名称', value: this.row[0] }, { label: '统一社会信用代码', value: '91330200MA2F' + String(this.seed).padStart(5, '0') + '9' }, { label: '法定代表人', value: '李振宇' },
                { label: '注册地址', value: this.row[1] + '集士港镇551号' }, { label: '所在区县', value: this.row[1] }, { label: '经营范围', value: '道路货物运输（普通货运 / 集装箱运输）' },
                { label: '经营许可证号', value: '浙交运管-' + String(this.seed + 100000) }, { label: '许可有效期', value: '2021-07-06 至 2026-07-06' }, { label: '货运车辆', value: this.row[3] + ' 辆' },
                { label: '从业人员', value: this.staff + ' 人' }, { label: '联系人 / 电话', value: '李振宇 0574-8660026' }, { label: '数据更新', value: '2026-11-11 08:00' }
            ]
        },
        tables() {
            return [
                { title: '名下货运车辆', columns: ['车牌号', '车辆类型', '核定载质量', '状态'], rows: ['重型半挂牵引车', '厢式货车', '集装箱半挂车', '危险品罐车', '重型自卸车', '冷藏车'].map((type, i) => ['浙B·' + (10000 + (this.seed + i * 1007) % 89999), type, (21 + (this.seed + i * 17) % 160 / 10).toFixed(1) + ' 吨', ['正常营运', '正常营运', '年审临期', '正常营运', '停运整改', '正常营运'][i]]) },
                { title: '从业人员', columns: ['姓名', '资格证号', '岗位', '状态'], rows: ['驾驶员', '押运员', '安全员', '调度员', '驾驶员', '装卸管理员'].map((role, i) => [['王强', '李伟', '张军', '陈磊', '刘勇', '杨涛'][i], 'JY' + (100000 + (this.seed + i * 73) % 899999), role, '在岗']) }
            ]
        }
    },
    mounted() {
        this.chart = echarts.init(this.$refs.trend)
        this.chart.setOption({ grid: { left: 45, right: 20, top: 20, bottom: 30 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10'], axisLabel: { color: '#8aa2c2' }}, yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: '#edf3fb' }}, axisLabel: { color: '#8aa2c2' }}, series: [{ type: 'line', data: [0.83, 0.75, 0.88, 0.8, 0.79, 0.85, 0.84, 0.91, 0.9, 0.96, 0.86, 0.96].map(v => Math.round(this.orders * v / 12)), lineStyle: { color: '#3287ff' }, itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.2)' }}] })
    },
    beforeDestroy() { if (this.chart) this.chart.dispose() },
    methods: {
        exportTable(table) {
            const csv = [table.columns, ...table.rows].map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\r\n')
            const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a'); link.href = url; link.download = this.row[0] + '-' + table.title + '.csv'; link.click(); URL.revokeObjectURL(url)
        }
    }
}
</script>
<style lang="scss" scoped>
.enterprise-detail { max-height: 770px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; color: #263b5b; section { background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; padding: 4px 14px 12px; margin-bottom: 12px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #7c9cc4; font-weight: normal; font-size: 11px; margin-left: 8px; } }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; div { background: #eff6ff; border: 1px solid #bcd6ff; border-radius: 4px; padding: 10px; } span, strong { display: block; } span { color: #7890ae; font-size: 12px; } strong { margin-top: 7px; font-size: 19px; } small { margin-left: 4px; color: #8da7c7; font-size: 12px; } }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 16px; margin-top: 10px; div { display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 10px 0; border-top: 1px dashed #e4edfa; font-size: 12px; } span { color: #8197b4; flex-shrink: 0; } strong { color: #20324c; overflow-wrap: anywhere; } }
.trend { height: 200px; }.heading { display: flex; align-items: center; justify-content: space-between; }.badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.warn { color: #d98221; background: #fff1df; } &.bad { color: #e25252; background: #fff0f0; } }
</style>
