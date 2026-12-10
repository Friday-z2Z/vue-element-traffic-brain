<template>
    <ScreenDialog :visible="visible" :title="selected ? '安全预警类型列表' : '预警总览 · 预警种类与处置'" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div v-if="visible" class="warning-overview">
            <template v-if="selected">
                <div class="context"><span>当前记录：<strong>{{ selected.name }}</strong> 来自 预警总览 · 预警种类与处置</span><button type="button" @click="back">← 返回上级</button></div>
                <div key="detail" class="scroll-body">
                    <section><h4>预警类型统计 <small>安全监管 · 预警库</small></h4>
                        <div class="stats"><div v-for="item in detailStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                        <div class="fields"><div v-for="item in detailFields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
                    </section>
                    <section><h4>近 12 个月该类预警（起）</h4><div ref="detailChart" class="chart" /></section>
                    <section v-for="table in detailTables" :key="table.title"><div class="section-head"><h4>{{ table.title }}</h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div><el-table :data="table.rows" size="mini"><el-table-column v-for="(col, i) in table.columns" :key="col" :label="col" :prop="String(i)" show-overflow-tooltip /></el-table></section>
                </div>
            </template>
            <div v-else key="overview" class="scroll-body">
                <div class="stats"><div v-for="item in stats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                <div class="charts">
                    <section v-for="panel in panels" :key="panel.title"><h4>{{ panel.title }}</h4>
                        <div v-if="panel.rows" class="bars"><div v-for="item in panel.rows" :key="item.name" class="bar-row"><span>{{ item.name }}</span><div class="bar-track"><i :style="{ width: (item.value / panel.max * 100) + '%' }" /></div><strong>{{ item.value }}</strong></div></div>
                        <div v-else ref="overviewChart" class="chart" />
                    </section>
                </div>
                <section><h4>预警清单</h4><el-table :data="warningRows" height="280" size="mini" class="warning-table" @row-click="openDetail"><el-table-column prop="name" label="预警类型" min-width="180" /><el-table-column prop="category" label="预警类别" min-width="180" /><el-table-column prop="value" label="数量" width="80" /><el-table-column prop="share" label="占比" width="90" /><el-table-column prop="enterprises" label="涉及企业" width="100" /><el-table-column label="处置状态" width="110"><template slot-scope="scope"><span class="badge" :class="{ overdue: scope.row.status === '已逾期' }">{{ scope.row.status }}</span></template></el-table-column></el-table></section>
            </div>
        </div>
    </ScreenDialog>
</template>
<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
const raw = [['车辆年检到期/不达标', '经营资质预警', 96], ['营运证过期', '经营资质预警', 62], ['经营许可证到期', '经营资质预警', 34], ['企业备案核查', '经营资质预警', 22], ['超速驾驶', '违规营运行为预警', 186], ['长时间驾驶', '违规营运行为预警', 118], ['未开启卫星定位', '违规营运行为预警', 58], ['违规上高速', '违规营运行为预警', 42]]
const months = ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10']
export default {
    components: { ScreenDialog },
    props: { visible: Boolean },
    data() { return { selected: null, chart: null } },
    computed: {
        warningRows() { return raw.map(([name, category, value]) => ({ name, category, value, share: (value / 618 * 100).toFixed(1) + '%', enterprises: Math.round(value * 0.35), status: value >= 100 ? '已逾期' : '处置中' })) },
        stats() { return [{ label: '预警总数', value: '618', unit: '起' }, { label: '经营资质预警', value: '214', unit: '起' }, { label: '违规营运行为预警', value: '404', unit: '起' }, { label: '已处理 / 处置率', value: '442 / 71.5', unit: '%' }] },
        panels() { return [{ title: '经营资质预警构成（起）', rows: this.warningRows.slice(0, 4), max: 96 }, { title: '违规营运行为预警构成（起）', rows: this.warningRows.slice(4), max: 186 }, { title: '近 7 日预警趋势（起）' }, { title: '预警处置状态与超速占比（起）', rows: [{ name: '已处理', value: 442 }, { name: '处置中', value: 142 }, { name: '已逾期', value: 34 }, { name: '其中超速驾驶', value: 186 }], max: 442 }] },
        detailStats() { const s = this.selected; return [{ label: '预警数量', value: s.value, unit: '条' }, { label: '占预警总数', value: s.share, unit: '' }, { label: '涉及企业', value: s.enterprises, unit: '家' }, { label: '处置状态', value: s.status, unit: '' }] },
        detailFields() { const s = this.selected; return [{ label: '预警类型', value: s.name }, { label: '预警类别', value: s.category }, { label: '统计周期', value: '2026-10-24 ~ 2026-10-30（近7天）' }, { label: '预警数量', value: s.value + ' 条' }, { label: '占预警总数', value: s.share }, { label: '涉及企业', value: s.enterprises + ' 家' }, { label: '涉及车辆', value: Math.round(s.value * 1.6) + ' 辆' }, { label: '主要发生区县', value: '北仑区' }, { label: '处置状态', value: s.status }, { label: '数据来源', value: '安全监管 · 预警库' }] },
        detailTables() { const s = this.selected; return [{ title: '涉及车辆清单', columns: ['车牌', '所属企业', '发生时间', '发生地点', '预警说明', '处置状态'], rows: Array.from({ length: 8 }, (_, i) => ['浙B' + (10001 + i * 123), '宁波' + ['顺通', '宏远', '海港', '众联'][i % 4] + '运输有限公司', '2026-10-' + (24 + i % 7) + ' 09:30', ['北仑区', '海曙区', '鄞州区', '江北区'][i % 4], s.name, s.status]) }, { title: '涉及企业清单', columns: ['企业名称', '涉及车辆', '预警数', '办结率', '状态'], rows: Array.from({ length: 8 }, (_, i) => ['宁波' + ['顺通', '宏远', '海港', '众联'][i % 4] + '运输有限公司', (1 + i % 3) + ' 辆', (2 + i) + ' 条', (70 + i * 3) + '%', ['已办结', '整改中', '已办结', '已逾期'][i % 4]]) }] }
    },
    watch: { visible(value) { if (value) { this.selected = null; this.draw() } else this.dispose() } },
    beforeDestroy() { this.dispose() },
    methods: {
        openDetail(row) { this.selected = row; this.draw() },
        back() { this.selected = null; this.draw() },
        dispose() { if (this.chart) { this.chart.dispose(); this.chart = null } },
        draw() { this.dispose(); this.$nextTick(() => { const el = this.selected ? this.$refs.detailChart : this.$refs.overviewChart; if (!el) return; this.chart = echarts.init(Array.isArray(el) ? el[0] : el); const values = this.selected ? months.map((_, i) => Math.max(1, Math.round(this.selected.value / 12 * [0.8, 0.9, 0.7, 1, 0.85, 1.1, 0.95, 0.8, 1.1, 1, 0.9, 1.05][i]))) : [96, 88, 102, 79, 95, 86, 72]; this.chart.setOption({ grid: { left: 45, right: 20, top: 20, bottom: 30 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: this.selected ? months : ['10-24', '10-25', '10-26', '10-27', '10-28', '10-29', '10-30'], axisLabel: { color: '#87a1c3' }}, yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: '#edf3fb' }}, axisLabel: { color: '#87a1c3' }}, series: [{ type: 'line', data: values, itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.18)' }}] }) }) },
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
