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
            <section class="capacity__card"><h4>年度业务量（万TEU） <button class="capacity__export" type="button" @click="exportRows('年度业务量', annualRows, ['年度', '业务量', '同比', '主要航线'])">导出</button></h4><div class="capacity__table"><div class="capacity__row capacity__row--four capacity__row--head"><span>年度</span><span>业务量</span><span>同比</span><span>主要航线</span></div><div v-for="row in annualRows" :key="row[0]" class="capacity__row capacity__row--four"><span v-for="(cell, i) in row" :key="i">{{ cell }}</span></div></div></section>
            <section class="capacity__card"><h4>主要合作方 <button class="capacity__export" type="button" @click="exportRows('主要合作方', partners, ['合作方', '合作类型', '年箱量(TEU)', '合作年限'])">导出</button></h4><div class="capacity__table"><div class="capacity__row capacity__row--four capacity__row--head"><span>合作方</span><span>合作类型</span><span>年箱量(TEU)</span><span>合作年限</span></div><div v-for="row in partners" :key="row[0]" class="capacity__row capacity__row--four"><span v-for="(cell, i) in row" :key="i">{{ cell }}</span></div></div></section>
        </template>
        <template v-else>
            <div class="capacity__tabs"><button v-for="item in ['整体运输能力', '效率分析']" :key="item" type="button" :class="{ active: tab === item }" @click="switchTab(item)">{{ item }}</button></div>
            <section class="capacity__card"><h4>{{ tab === '整体运输能力' ? '货代船代企业数量' : '港口运输效率' }} <small>易港通</small></h4><div class="capacity__stats"><div v-for="item in stats" :key="item[0]"><span>{{ item[0] }}</span><strong>{{ item[1] }}<small>{{ item[2] }}</small></strong></div></div></section>
            <div class="capacity__charts">
                <section class="capacity__card"><h4>{{ tab === '整体运输能力' ? '港口运输量统计' : '单车进出港运输次数统计' }} <small>{{ tab === '整体运输能力' ? '宁波舟山港集团' : '易港通' }}</small></h4><div class="capacity__segments"><button v-for="item in periods" :key="item" type="button" :class="{ active: period === item }" @click="setPeriod(item)">{{ item }}</button></div><div ref="chart1" class="capacity__chart" /></section>
                <section class="capacity__card"><h4>{{ tab === '整体运输能力' ? '货代/船代企业区域分布' : '提箱时长分布（预约→提箱）' }} <small>易港通</small></h4><div ref="chart2" class="capacity__chart" /></section>
            </div>
            <section v-if="tab === '效率分析'" class="capacity__card"><h4>平均提箱时长月度趋势 <small>小时</small></h4><div ref="chart3" class="capacity__chart" /></section>
            <section v-else class="capacity__card"><h4>货代/船代企业清单(TOP8) <small>易港通</small><small>共 {{ filtered.length }} 条</small><button class="capacity__export" type="button" @click="exportRows('货代船代企业清单', filtered, ['企业名称', '类型', '年业务量'])">导出</button></h4><div class="capacity__filter">企业名称 <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入关键词" /></div><div class="capacity__table capacity__table--list"><div class="capacity__row capacity__row--head"><span>企业名称</span><span>类型</span><span>年业务量</span></div><div v-for="row in filtered" :key="row[0]" class="capacity__row capacity__row--click" @click="openDetail(row)"><span>{{ row[0] }}</span><span>{{ row[1] }}</span><span>{{ row[2] }}</span></div><div v-if="!filtered.length" class="capacity__empty">暂无匹配企业</div></div></section>
        </template>
    </div>
</template>
<script>
const ENTERPRISES = [
    ['宁波安能运输有限公司', '货代', '1.9万TEU'], ['宁波宏远物流有限公司', '货代', '2.4万TEU'], ['宁波海港供应链有限公司', '船代', '2.8万TEU'], ['宁波顺通物流有限公司', '货代', '3.2万TEU'], ['宁波中远海运船务代理有限公司', '船代', '3.6万TEU'], ['宁波港东南物流集团有限公司', '货代', '4.1万TEU'], ['宁波北仑第三集装箱码头有限公司', '船代', '4.7万TEU'], ['宁波舟山港股份有限公司', '货代', '5.6万TEU']
]
const MONTHS = Array.from({ length: 12 }, (_, i) => `${i + 1}月`)
const VOLUMES = { 日: [['07-17', '07-18', '07-19', '07-20', '07-21', '07-22', '07-23', '07-24', '07-25', '07-26', '07-27', '07-28', '07-29'], [42, 37, 45, 40, 38, 46, 39, 41, 47, 38, 39, 45, 42]], 月: [MONTHS, [1012, 975, 1088, 1042, 1106, 1058, 997, 1060, 1120, 1032, 1048, 1102]], 季: [['Q1', 'Q2', 'Q3', 'Q4'], [3075, 3208, 3175, 3208]] }
export default {
    name: 'PortCapacity',
    data() { return { tab: '整体运输能力', period: '日', keyword: '', selected: null, charts: [] } },
    computed: {
        periods() { return this.tab === '整体运输能力' ? ['日', '月', '季'] : ['月', '季'] },
        stats() { return this.tab === '整体运输能力' ? [['货代企业数量', '1,862', '家'], ['船代企业数量', '268', '家'], ['本月新增备案', '36', '家'], ['年业务量过亿企业', '84', '家']] : [['单车月均进出港次数', '38.6', '次'], ['平均提箱时长', '2.6', '小时'], ['预约提箱准时率', '92.4', '%'], ['堆场倒短平均耗时', '48', '分钟']] },
        filtered() { return ENTERPRISES.filter(row => row[0].includes(this.keyword)) },
        detailStats() { return [['年业务量', this.selected[2]], ['企业类型', this.selected[1]], ['合作船公司', '8 家'], ['备案状态', '正常备案']] },
        detailFields() { return [['企业名称', this.selected[0]], ['统一社会信用代码', '91330206MA2A12345X'], ['企业类型', this.selected[1]], ['法定代表人', '陈建国'], ['注册地址', '宁波市北仑区港口路88号'], ['成立日期', '2012-06-12'], ['经营范围', '国际货运代理、无船承运、报关报检'], ['年业务量', this.selected[2]], ['备案编号', 'BA202601'], ['备案状态', '正常备案'], ['联系人 / 电话', '陈晓东 0574-86810460']] },
        annualRows() { const value = parseFloat(this.selected[2]); return [0.72, 0.84, 0.94, 1.02, 1].map((n, i) => [2022 + i, (value * n).toFixed(1), ['—', '+16.7%', '+11.9%', '+8.5%', '-2.0%'][i], ['欧洲线', '美西线', '东南亚线', '日韩线', '中东线'][i]]) },
        partners() { return [['宁波远洋运输有限公司', '船公司', '12,800', '8年'], ['宁波海港物流有限公司', '货主', '8,600', '6年'], ['宁波甬舟供应链有限公司', '同行货代', '6,200', '5年'], ['宁波通达报关有限公司', '报关行', '4,800', '4年'], ['宁波港区集卡车队', '车队', '3,600', '3年'], ['宁波港口仓储有限公司', '仓储', '2,800', '3年']] }
    },
    mounted() { this.renderCharts(); window.addEventListener('resize', this.resizeCharts) },
    beforeDestroy() { window.removeEventListener('resize', this.resizeCharts); this.disposeCharts() },
    methods: {
        disposeCharts() { this.charts.forEach(chart => chart.dispose()); this.charts = [] },
        resizeCharts() { this.charts.forEach(chart => chart.resize()) },
        switchTab(tab) { if (this.tab === tab) return; this.disposeCharts(); this.tab = tab; this.period = tab === '整体运输能力' ? '日' : '月'; this.$nextTick(this.renderCharts) },
        setPeriod(period) { this.period = period; this.disposeCharts(); this.$nextTick(this.renderCharts) },
        openDetail(row) { this.disposeCharts(); this.selected = row; this.$emit('detail-change', true); this.$nextTick(this.renderCharts) },
        back() { this.disposeCharts(); this.selected = null; this.$emit('detail-change', false); this.$nextTick(this.renderCharts) },
        exportRows(name, rows, header) { const csv = [header, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = name + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) },
        draw(ref, labels, series, unit) {
            const el = this.$refs[ref]; if (!el) return
            const chart = this.$Echarts.init(el); this.charts.push(chart)
            chart.setOption({ color: ['#398cff', '#1663c9'], tooltip: { trigger: 'axis' }, legend: { show: series.length > 1, top: 0, textStyle: { fontSize: 10 }}, grid: { left: 42, right: 12, top: series.length > 1 ? 36 : 16, bottom: 36 }, xAxis: { type: 'category', data: labels, axisLabel: { fontSize: 10, color: '#8298b8', interval: 'auto' }, axisLine: { lineStyle: { color: '#d7e5f8' }}}, yAxis: { type: 'value', name: unit || '', nameTextStyle: { fontSize: 10 }, splitLine: { lineStyle: { color: '#edf3fb' }}, axisLabel: { fontSize: 10, color: '#8298b8' }}, series: series.map(s => ({ ...s, smooth: s.type === 'line', barMaxWidth: 22, areaStyle: s.area ? { opacity: 0.08 } : undefined })) })
        },
        renderCharts() {
            if (this.selected) { this.draw('detailChart', this.annualRows.map(r => r[0]), [{ name: '业务量', type: 'bar', data: this.annualRows.map(r => Number(r[1])) }], '万TEU'); return }
            if (this.tab === '整体运输能力') {
                const data = VOLUMES[this.period]; this.draw('chart1', data[0], [{ name: '运输量', type: 'line', area: true, data: data[1] }], '万吨')
                this.draw('chart2', ['海曙区', '江北区', '北仑区', '镇海区', '鄞州区', '奉化区', '象山县', '宁海县', '余姚市', '慈溪市'], [{ name: '货代企业(家)', type: 'bar', data: [190, 148, 468, 262, 226, 128, 58, 92, 150, 152] }, { name: '船代企业(家)', type: 'bar', data: [22, 12, 82, 46, 32, 18, 10, 8, 16, 22] }])
            } else {
                const quarterly = this.period === '季'; this.draw('chart1', quarterly ? ['Q1', 'Q2', 'Q3', 'Q4'] : MONTHS, [{ name: '进出港次数', type: 'bar', data: quarterly ? [108, 114, 117, 118] : [34, 36, 38, 37, 39, 38, 40, 39, 39, 40, 40, 38] }], '次')
                this.draw('chart2', ['1小时内', '1-2小时', '2-3小时', '3-4小时', '4小时以上'], [{ name: '占比', type: 'bar', data: [32, 37, 18, 8, 4] }], '%')
                this.draw('chart3', MONTHS, [{ name: '平均提箱时长', type: 'line', data: [2.72, 2.6, 2.66, 2.5, 2.58, 2.44, 2.6, 2.5, 2.66, 2.58, 2.48, 2.56] }], '小时')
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
