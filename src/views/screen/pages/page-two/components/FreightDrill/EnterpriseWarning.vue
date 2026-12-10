<template>
    <ScreenDialog :visible="visible" :title="selected ? '企业预警详情' : '企业预警数量分析 · 企业预警明细'" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div v-if="visible" class="enterprise-warning">
            <div v-if="selected" class="context"><span>当前记录：<strong>{{ selected.name }}</strong> 来自 企业预警数量分析 · 企业预警明细</span><button type="button" @click="back">← 返回上级</button></div>
            <div :key="selected ? 'detail' : 'overview'" class="scroll-body">
                <template v-if="selected">
                    <section><h4>企业预警归集 <small>省道路运输 + 卫星定位 + 执法管理 日更新</small></h4>
                        <div class="stats"><div v-for="item in detailStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                        <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
                    </section>
                    <section><h4>近 12 个月该企业预警（起）</h4><div ref="detailChart" class="chart" /></section>
                    <section v-for="table in tables" :key="table.title"><div class="section-head"><h4>{{ table.title }}</h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div><el-table :data="table.rows" size="mini" height="240"><el-table-column v-for="(col, i) in table.columns" :key="col" :label="col" :prop="String(i)" show-overflow-tooltip><template slot-scope="scope"><span v-if="col === '处置状态' || col === '结果'" class="badge" :class="{ warn: ['处置中', '整改中'].includes(scope.row[i]), bad: scope.row[i] === '已逾期' }">{{ scope.row[i] }}</span><template v-else>{{ scope.row[i] }}</template></template></el-table-column></el-table></section>
                </template>
                <template v-else>
                    <div class="stats"><div v-for="item in overviewStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                    <section><h4>企业预警数量排名（TOP8，起）</h4><div ref="rankChart" class="chart" /></section>
                    <section><h4>重点企业预警类型构成（起）</h4><div ref="typeChart" class="chart" /></section>
                    <section><h4>企业预警明细（TOP9）</h4><el-table :data="rows" size="mini" height="280" class="clickable" @row-click="openDetail"><el-table-column prop="name" label="企业名称" min-width="220" /><el-table-column prop="count" label="预警数" width="100" /><el-table-column prop="share" label="占比" width="100" /><el-table-column prop="type" label="主要类型" min-width="150" /><el-table-column label="状态" width="120"><template slot-scope="scope"><span class="badge" :class="{ warn: scope.row.status === '重点监管' }">{{ scope.row.status }}</span></template></el-table-column></el-table></section>
                </template>
            </div>
        </div>
    </ScreenDialog>
</template>
<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
const enterprises = [['宁波港东南物流', 62], ['宁波顺达重载', 54], ['宁波甬安危化', 47], ['宁波港联物流', 41], ['宁波迅驰供应链', 36], ['宁波安途运输', 31], ['宁波海陆通货运', 27], ['宁波集装箱运输', 23], ['宁波甬通物流', 19]]
const warningTypes = ['车辆年检到期/不达标', '营运证过期', '经营许可证到期', '企业备案核查', '超速驾驶', '长时间驾驶', '未开启卫星定位', '违规上高速']
export default {
    components: { ScreenDialog },
    props: { visible: Boolean },
    data() { return { selected: null, charts: [] } },
    computed: {
        rows() { const types = ['超速驾驶', '长时间驾驶', '未开启卫星定位', '证件到期']; return enterprises.map(([name, count], i) => ({ name, count, share: (count / 618 * 100).toFixed(1) + '%', type: types[i % 4], status: i < 3 ? '重点监管' : '关注' })) },
        overviewStats() { return [{ label: '预警企业', value: 168, unit: '家' }, { label: '预警总数', value: 618, unit: '起' }, { label: '首位企业', value: 62, unit: '起' }, { label: '前三占比', value: '26.4', unit: '%' }] },
        detailStats() { const count = this.selected.count; const qualification = Math.round(count * 0.35); return [{ label: '预警总数', value: count, unit: '起' }, { label: '经营资质预警', value: qualification, unit: '起' }, { label: '违规营运预警', value: count - qualification, unit: '起' }, { label: '处置率', value: (Math.round(count * 0.72) / count * 100).toFixed(1), unit: '%' }] },
        fields() { const s = this.selected; const q = Math.round(s.count * 0.35); return [{ label: '企业名称', value: s.name }, { label: '所属区县', value: '奉化区西坞街道' }, { label: '经营业态', value: '普通货运' }, { label: '车辆数', value: '133 辆' }, { label: '预警总数', value: s.count + ' 起' }, { label: '占全市预警', value: s.share }, { label: '经营资质预警', value: q + ' 起' }, { label: '违规营运预警', value: (s.count - q) + ' 起' }, { label: '主要预警类型', value: s.type }, { label: '已处理', value: Math.round(s.count * 0.72) + ' 起' }, { label: '统计周期', value: '2026-10-24 ~ 2026-10-30（近7天）' }, { label: '监管状态', value: s.status }, { label: '数据来源', value: '省道路运输基础库 + 省卫星定位平台 + 执法管理' }] },
        tables() { return [{ title: '预警明细', columns: ['预警时间', '车牌', '预警类型', '预警类别', '发生地点', '处置状态'], rows: warningTypes.map((type, i) => ['2026-10-' + (30 - i % 7) + ' 09:30', '浙B' + (10001 + i * 123), type, i < 4 ? '经营资质预警' : '违规营运行为预警', '奉化区西坞街道', ['已处理', '处置中', '已处理', '已逾期'][i % 4]]) }, { title: '处置记录', columns: ['时间', '处置环节', '责任单位', '结果'], rows: ['预警下发', '企业签收', '现场核查', '整改落实', '复查', '归档'].map((step, i) => ['2026-10-' + (24 + i) + ' 09:30', step, ['市交通运输局', '区交通运输局', '企业安全员'][i % 3], ['已下发', '已签收', '已核查', '整改中', '已复查', '已归档'][i]]) }] }
    },
    watch: { visible(value) { if (value) { this.selected = null; this.draw() } else this.dispose() } },
    beforeDestroy() { this.dispose() },
    methods: {
        openDetail(row) { this.selected = row; this.draw() },
        back() { this.selected = null; this.draw() },
        dispose() { this.charts.forEach(chart => chart.dispose()); this.charts = [] },
        makeChart(el, option) { if (!el) return; const chart = echarts.init(el); chart.setOption(option); this.charts.push(chart) },
        draw() {
            this.dispose(); this.$nextTick(() => {
                if (this.selected) { this.makeChart(this.$refs.detailChart, { grid: { left: 45, right: 20, top: 20, bottom: 30 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10'] }, yAxis: { type: 'value', scale: true }, series: [{ type: 'line', data: [0.8, 1.05, 0.95, 1.2, 1.1, 0.75, 1.25, 0.9, 0.8, 1, 0.95, 0.75].map(v => Math.max(3, Math.round(this.selected.count * 0.36 * v))), itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.18)' }}] }); return }
                this.makeChart(this.$refs.rankChart, { grid: { left: 130, right: 45, top: 10, bottom: 25 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'value' }, yAxis: { type: 'category', inverse: true, data: this.rows.slice(0, 8).map(row => row.name) }, series: [{ type: 'bar', barMaxWidth: 14, data: this.rows.slice(0, 8).map(row => row.count), itemStyle: { color: '#3287ff' }, label: { show: true, position: 'right' }}] })
                this.makeChart(this.$refs.typeChart, { color: ['#3287ff', '#67a5ff', '#2369c9', '#9bc5ff'], grid: { left: 45, right: 20, top: 42, bottom: 30 }, tooltip: { trigger: 'axis' }, legend: { top: 0 }, xAxis: { type: 'category', data: ['港东南物流', '顺达重载', '甬安危化'] }, yAxis: { type: 'value' }, series: [{ name: '超速驾驶', data: [22, 19, 12] }, { name: '长时间驾驶', data: [16, 14, 9] }, { name: '未开启卫星定位', data: [12, 9, 14] }, { name: '证件到期', data: [12, 12, 12] }].map(item => ({ ...item, type: 'bar', barMaxWidth: 24 })) })
            })
        },
        exportTable(table) { const csv = [table.columns, ...table.rows].map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = this.selected.name + '-' + table.title + '.csv'; link.click(); URL.revokeObjectURL(url) }
    }
}
</script>
<style lang="scss" scoped>
.enterprise-warning { color: #263b5b; font-size: 13px; .scroll-body { max-height: 800px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; } section { padding: 4px 14px 12px; margin-bottom: 12px; background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #8ca5c5; font-weight: normal; font-size: 11px; } }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 12px; div { padding: 12px; border: 1px solid #cde0ff; border-radius: 5px; background: #f6faff; } span, strong { display: block; } span { color: #8197b4; font-size: 12px; } strong { margin-top: 6px; font-size: 21px; } small { margin-left: 4px; font-size: 12px; color: #8ca5c5; } }
.chart { height: 210px; }.fields { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0 16px; div { display: flex; gap: 8px; padding: 10px 0; border-top: 1px dashed #e4edfa; } span { color: #8197b4; flex-shrink: 0; } strong { overflow-wrap: anywhere; } }.context { display: flex; justify-content: space-between; color: #8da4c3; margin-bottom: 12px; strong { color: #496587; } button { border: 0; color: #2e80f6; background: transparent; cursor: pointer; } }.section-head { display: flex; align-items: center; justify-content: space-between; }.clickable { cursor: pointer; }.badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.warn { color: #d98221; background: #fff1df; } &.bad { color: #df5151; background: #fff0f0; } }
</style>
