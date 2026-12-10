<template>
    <ScreenDialog :visible="visible" :title="selected ? '区县预警分布详情' : '注册地分析 · 区县预警分布'" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div v-if="visible" class="district-warning">
            <div v-if="selected" class="context"><span>当前记录：<strong>{{ selected.name }}</strong> 来自 注册地分析 · 区县预警分布</span><button type="button" @click="back">← 返回上级</button></div>
            <div :key="selected ? 'detail' : 'overview'" class="scroll-body">
                <template v-if="selected">
                    <section><h4>区县预警分布 <small>省道路运输 + 卫星定位 + 执法管理 日更新</small></h4><div class="stats"><div v-for="item in detailStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div><div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div></section>
                    <section><h4>近 12 个月该区县预警（起）</h4><div ref="detailChart" class="chart" /></section>
                    <section v-for="table in tables" :key="table.title"><div class="section-head"><h4>{{ table.title }}</h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div><el-table :data="table.rows" height="240" size="mini"><el-table-column v-for="(col, i) in table.columns" :key="col" :label="col" :prop="String(i)" show-overflow-tooltip><template slot-scope="scope"><span v-if="col === '状态'" class="badge" :class="{ warn: scope.row[i] === '重点关注' }">{{ scope.row[i] }}</span><template v-else>{{ scope.row[i] }}</template></template></el-table-column></el-table></section>
                </template>
                <template v-else>
                    <div class="stats"><div v-for="item in overviewStats" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
                    <section><h4>各区县预警事件数（起）</h4><div ref="rankChart" class="chart" /></section>
                    <section><h4>该区县预警类别构成（起）</h4><div class="bars"><div v-for="item in composition" :key="item.name" class="bar-row"><span>{{ item.name }}</span><div class="bar-track"><i :style="{ width: (item.value / 41 * 100) + '%' }" /></div><strong>{{ item.value }}</strong></div></div></section>
                    <section><h4>区县预警明细（10 个区县）</h4><el-table :data="rows" size="mini" height="280" class="clickable" @row-click="openDetail"><el-table-column prop="name" label="区县" min-width="160" /><el-table-column prop="count" label="预警数" min-width="100" /><el-table-column prop="share" label="占比" min-width="100" /><el-table-column prop="cumulative" label="累计占比" min-width="120" /><el-table-column label="状态" min-width="120"><template slot-scope="scope"><span class="badge" :class="{ warn: scope.row.status === '重点关注' }">{{ scope.row.status }}</span></template></el-table-column></el-table></section>
                </template>
            </div>
        </div>
    </ScreenDialog>
</template>
<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
const districts = [['北仑区', 118], ['鄞州区', 96], ['海曙区', 82], ['镇海区', 68], ['慈溪市', 56], ['余姚市', 48], ['江北区', 44], ['奉化区', 38], ['宁海县', 36], ['象山县', 32]]
export default {
    components: { ScreenDialog },
    props: { visible: Boolean },
    data() { return { selected: null, chart: null } },
    computed: {
        rows() { let accumulated = 0; return districts.map(([name, count], index) => { accumulated += count; return { name, count, share: (count / 618 * 100).toFixed(1) + '%', cumulative: (accumulated / 618 * 100).toFixed(1) + '%', status: index < 3 ? '重点关注' : '正常' } }) },
        overviewStats() { return [{ label: '覆盖区县', value: 10, unit: '个' }, { label: '首位区县', value: '北仑区', unit: '' }, { label: '首位事件', value: 118, unit: '起' }, { label: '合计', value: 618, unit: '起' }] },
        composition() { return [{ name: '经营资质类', value: 41 }, { name: '超速驾驶', value: 35 }, { name: '长时间驾驶', value: 22 }, { name: '未开启卫星定位', value: 11 }, { name: '违规上高速', value: 8 }] },
        detailStats() { const n = this.selected.count; return [{ label: '预警总数', value: n, unit: '起' }, { label: '涉及企业', value: Math.round(n * 0.27), unit: '家' }, { label: '经营资质预警', value: Math.round(n * 0.35), unit: '起' }, { label: '处置率', value: (Math.round(n * 0.72) / n * 100).toFixed(1), unit: '%' }] },
        fields() { const s = this.selected; const q = Math.round(s.count * 0.35); return [{ label: '区县', value: s.name }, { label: '预警总数', value: s.count + ' 起' }, { label: '占全市预警', value: s.share }, { label: '累计占比', value: s.cumulative }, { label: '涉及企业', value: Math.round(s.count * 0.27) + ' 家' }, { label: '涉及车辆', value: Math.round(s.count * 1.35) + ' 辆' }, { label: '经营资质预警', value: q + ' 起' }, { label: '违规营运预警', value: (s.count - q) + ' 起' }, { label: '超速驾驶', value: Math.round(s.count * 0.3) + ' 起' }, { label: '未开启卫星定位', value: Math.round(s.count * 0.09) + ' 起' }, { label: '已处理', value: Math.round(s.count * 0.72) + ' 起' }, { label: '统计周期', value: '2026-10-24 ~ 2026-10-30（近7天）' }, { label: '数据来源', value: '省道路运输基础库（企业注册地）+ 省卫星定位平台' }] },
        tables() { const n = this.selected.count; return [{ title: '区内企业预警排名', columns: ['企业名称', '预警数', '主要类型', '处置率', '状态'], rows: ['港东南物流', '顺达重载', '甬安危化', '港联物流', '迅驰供应链', '安途运输', '海陆通货运', '甬通物流'].map((name, i) => ['宁波' + name, Math.max(1, Math.round(n * 0.16 * (1 - i * 0.1))) + ' 起', ['超速驾驶', '长时间驾驶', '未开启卫星定位', '车辆年检到期/不达标'][i % 4], (72 + i * 3) + '%', i < 3 ? '重点关注' : '正常']) }, { title: '分月预警与处置', columns: ['月份', '预警数', '经营资质', '违规营运', '处置率'], rows: ['05月', '06月', '07月', '08月', '09月', '10月(近7天)'].map((month, i) => { const total = i === 5 ? n : Math.round(n * 4.2 * [0.9, 1, 0.85, 1.1, 0.95][i]); const q = Math.round(total * 0.35); return [month, total, q, total - q, (i === 5 ? (Math.round(n * 0.72) / n * 100).toFixed(1) : 72 + i * 3) + '%'] }) }] }
    },
    watch: { visible(value) { if (value) { this.selected = null; this.draw() } else this.dispose() } },
    beforeDestroy() { this.dispose() },
    methods: {
        openDetail(row) { this.selected = row; this.draw() },
        back() { this.selected = null; this.draw() },
        dispose() { if (this.chart) { this.chart.dispose(); this.chart = null } },
        draw() {
            this.dispose(); this.$nextTick(() => {
                const el = this.selected ? this.$refs.detailChart : this.$refs.rankChart; if (!el) return
                this.chart = echarts.init(el)
                if (this.selected) { this.chart.setOption({ grid: { left: 50, right: 20, top: 20, bottom: 30 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10'] }, yAxis: { type: 'value', scale: true }, series: [{ type: 'line', data: [0.9, 1.05, 0.95, 1.2, 1.1, 0.85, 1.15, 0.9, 0.8, 1, 0.95, 0.9].map(v => Math.max(20, Math.round(this.selected.count * 4.2 * v))), itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.18)' }}] }); return }
                this.chart.setOption({ grid: { left: 90, right: 45, top: 10, bottom: 25 }, tooltip: { trigger: 'axis' }, xAxis: { type: 'value' }, yAxis: { type: 'category', inverse: true, data: this.rows.map(row => row.name) }, series: [{ type: 'bar', barMaxWidth: 12, data: this.rows.map(row => row.count), itemStyle: { color: '#3287ff' }, label: { show: true, position: 'right' }}] })
                this.chart.on('click', params => { const row = this.rows[params.dataIndex]; if (row) this.openDetail(row) })
            })
        },
        exportTable(table) { const csv = [table.columns, ...table.rows].map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = this.selected.name + '-' + table.title + '.csv'; link.click(); URL.revokeObjectURL(url) }
    }
}
</script>
<style lang="scss" scoped>
.district-warning { color: #263b5b; font-size: 13px; .scroll-body { max-height: 800px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; } section { padding: 4px 14px 12px; margin-bottom: 12px; background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #8ca5c5; font-weight: normal; font-size: 11px; } }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 12px; div { padding: 12px; border: 1px solid #cde0ff; border-radius: 5px; background: #f6faff; } span, strong { display: block; } span { color: #8197b4; font-size: 12px; } strong { margin-top: 6px; font-size: 21px; } small { margin-left: 4px; font-size: 12px; color: #8ca5c5; } }
.chart { height: 210px; }.bars { width: 60%; margin: auto; display: grid; gap: 10px; padding: 12px 0; }.bar-row { display: grid; grid-template-columns: 120px 1fr 36px; align-items: center; gap: 10px; }.bar-row strong { text-align: right; }.bar-track { height: 22px; border-radius: 4px; background: #edf4fc; overflow: hidden; i { display: block; height: 100%; background: linear-gradient(90deg, #88baff, #2e80f6); border-radius: 4px; } }
.fields { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0 16px; div { display: flex; gap: 8px; padding: 10px 0; border-top: 1px dashed #e4edfa; } span { color: #8197b4; flex-shrink: 0; } strong { overflow-wrap: anywhere; } }.context { display: flex; justify-content: space-between; color: #8da4c3; margin-bottom: 12px; strong { color: #496587; } button { border: 0; color: #2e80f6; background: transparent; cursor: pointer; } }.section-head { display: flex; align-items: center; justify-content: space-between; }.clickable { cursor: pointer; }.badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.warn { color: #d98221; background: #fff1df; } }
</style>
