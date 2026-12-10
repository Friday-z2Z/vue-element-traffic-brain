<template>
    <div class="warning-drill">
        <template v-if="selected">
            <div class="warning-drill__breadcrumb">当前记录：<strong>{{ selected[0] }}</strong><span> · 来自 预警清单</span><button type="button" @click="back">← 返回上级</button></div>
            <section class="warning-drill__card">
                <h4>{{ isHeat ? '监测区域信息' : '预警信息' }} <small>{{ isHeat ? 'BDS / GPS 热力' : '定位 + 所属企业 + 从业人员关联分析' }}</small><small>日更新</small></h4>
                <div class="warning-drill__stats"><div v-for="item in stats" :key="item[0]"><span>{{ item[0] }}</span><strong>{{ item[1] }}</strong></div></div>
                <div class="warning-drill__fields"><div v-for="item in fields" :key="item[0]" :class="{ 'warning-drill__field--wide': item[2] }"><span>{{ item[0] }}</span><b>{{ item[1] }}</b></div></div>
            </section>
            <section class="warning-drill__card"><h4>{{ isHeat ? '今日分时段聚集车辆（辆）' : '近 12 个月同类聚集预警（次）' }}</h4><div ref="chart" class="warning-drill__chart" /></section>
        </template>
        <section v-for="section in sections" :key="section.title" class="warning-drill__card">
            <h4>{{ section.title }} <small v-if="!selected">{{ section.source }}</small><small v-if="!selected">共 {{ visibleRows(section).length }} 条</small><button class="warning-drill__export" type="button" @click="exportRows(section)">导出</button></h4>
            <div v-if="!selected" class="warning-drill__filter">{{ section.filter }} <el-input v-model.trim="keywords[section.kind]" size="mini" clearable placeholder="请输入关键词" /></div>
            <div class="warning-drill__row warning-drill__row--head" :style="grid(section)"><span v-for="col in section.columns" :key="col">{{ col }}</span></div>
            <div v-for="(row, rowIndex) in visibleRows(section)" :key="rowIndex" class="warning-drill__row" :class="{ 'warning-drill__row--click': !selected }" :style="grid(section)" @click="!selected && openDetail(section.kind, row)"><span v-for="(cell, index) in row" :key="index"><i v-if="section.badge === index" class="warning-drill__badge" :class="badgeClass(cell)">{{ cell }}</i><template v-else>{{ cell }}</template></span></div>
            <div v-if="!visibleRows(section).length" class="warning-drill__empty">暂无匹配数据</div>
        </section>
    </div>
</template>
<script>
const WARNINGS = [['北仑港区闸口周边', 86, '宁波海港物流有限公司等 3 家', '二级'], ['梅山保税港区', 52, '宁波甬舟运输有限公司', '三级'], ['镇海港区西停车场', 38, '宁波众联供应链有限公司', '三级'], ['大榭招商堆场', 24, '宁波陆港物流有限公司', '三级'], ['穿山港区疏港路', 18, '宁波捷通货运有限公司', '三级']]
const HEAT = [['北仑港区聚集区', 86, '高'], ['梅山港区聚集区', 52, '中'], ['镇海港区聚集区', 38, '中'], ['大榭港区聚集区', 24, '低']]
const TIMES = ['00:00-04:00', '04:00-08:00', '08:00-12:00', '12:00-16:00', '16:00-20:00', '20:00-24:00']
const VALUES = [4, 18, 46, 28, 52, 12]
export default {
    name: 'PortWarning',
    data() { return { selected: null, kind: '', keywords: { warning: '', heat: '' }, chart: null } },
    computed: {
        isHeat() { return this.kind === 'heat' },
        stats() { return this.isHeat ? [['聚集车辆数', `${this.selected[1]} 辆`], ['热力等级', this.selected[2]], ['关联企业', '11 家'], ['峰值时段', '16:00-20:00']] : [['聚集车辆数', `${this.selected[1]} 辆`], ['预判等级', this.selected[3]], ['关联企业', this.selected[2].includes('3 家') ? '3 家' : '1 家'], ['持续时长', '88 分钟']] },
        fields() { const r = this.selected; return this.isHeat ? [['监测区域', r[0]], ['覆盖面积', '4.6 平方公里'], ['聚集车辆数', `${r[1]} 辆`], ['热力等级', r[2]], ['关联企业', '11 家'], ['峰值时段', '16:00-20:00'], ['监测方式', '卫星定位热力栅格（500m）'], ['所属辖区', r[0].startsWith('镇海') ? '镇海区' : '北仑区'], ['统计时间', '2026-11-11 08:00'], ['数据来源', 'BDS / GPS 热力'], ['更新时间', '2026-11-11 08:10']] : [['预警编号', 'YJ-642101'], ['预警区域', r[0]], ['聚集车辆数', `${r[1]} 辆`], ['关联企业', r[2], true], ['预判等级', r[3]], ['触发规则', '同一区域 30 分钟内聚集 ≥ 20 辆且平均停留 > 40 分钟'], ['触发时间', '2026-11-02 08:26'], ['持续时长', '88 分钟'], ['处置状态', '处置中'], ['处置单位', '港区交通管理部门'], ['数据来源', '卫星定位 + 卡口 + 易港通预约'], ['更新时间', '2026-11-02 09:54']] },
        sections() {
            if (!this.selected) return [{ kind: 'warning', title: '集卡群体聚集预判预警', source: '定位+所属企业+从业人员关联分析', filter: '区域', columns: ['区域', '聚集车辆数', '关联企业', '预判等级'], rows: WARNINGS, widths: '2fr 1fr 2.5fr 1fr', badge: 3 }, { kind: 'heat', title: '聚集热力监测区域', source: 'BDS/GPS热力', filter: '监测区域', columns: ['监测区域', '聚集车辆数', '热力等级'], rows: HEAT, widths: '3fr 1fr 1.5fr', badge: 2 }]
            if (this.isHeat) return [{ title: '分时段聚集车辆', columns: ['时段', '聚集车辆', '平均停留', '热力等级'], rows: TIMES.map((t, i) => [t, VALUES[i], [30, 42, 54, 64, 103, 40][i] + ' 分钟', ['低', '中', '高', '中', '高', '低'][i]]), badge: 3 }, { title: '区域关联企业', columns: ['企业名称', '车辆数', '占比', '日均进出'], rows: [['宁波海港物流有限公司', 12, '24%', 108], ['宁波甬舟运输有限公司', 9, '18%', 86], ['宁波众联供应链有限公司', 8, '16%', 72], ['宁波陆港物流有限公司', 6, '12%', 54], ['宁波捷通货运有限公司', 5, '10%', 42]] }]
            return [{ title: '关联车辆清单', columns: ['车牌号', '所属企业', '驾驶员', '停留时长'], rows: [['浙B·K53J3', '镇海石化物流有限公司', '胡建平', '26 分钟'], ['浙B·H83G3', '宁海万顺货运有限公司', '沈志强', '46 分钟'], ['浙B·B66C4', '宁波安能物流有限公司', '沈国强', '129 分钟'], ['浙B·B53E7', '宁波陆港供应链有限公司', '胡海波', '31 分钟'], ['浙B·H57C4', '浙江甬运物流有限公司', '徐振宇', '82 分钟'], ['浙B·P23G8', '宁波安能物流有限公司', '张国强', '63 分钟']] }, { title: '处置流转记录', columns: ['时间', '处置环节', '责任单位', '结果'], rows: [['2026-11-02 08:26', '系统预警', '市交通运输局', '已闭环'], ['2026-11-02 08:38', '人工核实', '北仑区交通运输局', '已闭环'], ['2026-11-02 09:02', '现场疏导', '港区交警大队', '进行中'], ['2026-11-02 09:54', '处置反馈', '港区交通管理部门', '待核实']], badge: 3 }]
        }
    },
    beforeDestroy() { this.destroyChart(); window.removeEventListener('resize', this.resizeChart) },
    methods: {
        visibleRows(section) { const keyword = section.kind ? this.keywords[section.kind] : ''; return section.rows.filter(row => String(row[0]).includes(keyword)) },
        grid(section) { return { gridTemplateColumns: section.widths || 'repeat(4, minmax(0, 1fr))' } },
        badgeClass(value) { return { 'is-high': value === '高', 'is-mid': value === '中' || value === '进行中' || value === '待核实', 'is-low': value === '低' || value === '已闭环' } },
        openDetail(kind, row) { this.kind = kind; this.selected = row; this.$emit('detail-change', kind === 'heat' ? '聚集热力区域详情' : '集卡聚集预警详情'); this.$nextTick(() => { this.$el.scrollTop = 0; this.drawChart() }) },
        back() { this.destroyChart(); this.selected = null; this.kind = ''; this.$emit('detail-change', ''); this.$nextTick(() => { this.$el.scrollTop = 0 }) },
        destroyChart() { if (this.chart) this.chart.dispose(); this.chart = null; window.removeEventListener('resize', this.resizeChart) },
        resizeChart() { if (this.chart) this.chart.resize() },
        drawChart() { if (!this.$refs.chart) return; this.chart = this.$Echarts.init(this.$refs.chart); window.addEventListener('resize', this.resizeChart); const heat = this.isHeat; this.chart.setOption({ color: ['#398cff'], tooltip: { trigger: 'axis' }, grid: { left: 38, right: 12, top: 18, bottom: 30 }, xAxis: { type: 'category', data: heat ? ['0-4', '4-8', '8-12', '12-16', '16-20', '20-24'] : ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10'], axisLabel: { color: '#8298b8', fontSize: 10 }, axisLine: { lineStyle: { color: '#d7e5f8' }}}, yAxis: { type: 'value', splitLine: { lineStyle: { color: '#edf3fb' }}, axisLabel: { color: '#8298b8', fontSize: 10 }}, series: [{ type: heat ? 'bar' : 'line', data: heat ? VALUES : [20, 15, 24, 19, 28, 22, 17, 26, 21, 16, 25, 16], barMaxWidth: 24, areaStyle: heat ? undefined : { opacity: 0.12 }}] }) },
        exportRows(section) { const csv = [section.columns, ...this.visibleRows(section)].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n'); const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = section.title + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }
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
