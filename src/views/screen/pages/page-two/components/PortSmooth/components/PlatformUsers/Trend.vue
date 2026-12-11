<template>
    <div v-if="points.length" ref="chart" :class="['platform-trend', { 'platform-trend--mini': mini }]" />
    <div v-else class="platform-trend__empty">暂无数据</div>
</template>
<script>
import * as echarts from 'echarts'

export default {
    name: 'PlatformUsersTrend',
    props: { rows: { type: Array, default: () => [] }, field: { type: String, required: true }, mini: Boolean },
    computed: {
        points() { return this.rows.filter(row => row.date && row[this.field] != null && row[this.field] !== '') }
    },
    watch: { rows: { handler() { this.$nextTick(this.draw) }, deep: true }, field() { this.$nextTick(this.draw) } },
    mounted() { window.addEventListener('resize', this.resize); this.$nextTick(this.draw) },
    beforeDestroy() { window.removeEventListener('resize', this.resize); if (this.chart) this.chart.dispose() },
    methods: {
        resize() { if (this.chart) this.chart.resize() },
        draw() {
            if (!this.$refs.chart) { if (this.chart) this.chart.dispose(); this.chart = null; return }
            if (!this.chart || this.chart.getDom() !== this.$refs.chart) {
                if (this.chart) this.chart.dispose()
                this.chart = echarts.init(this.$refs.chart)
            }
            this.chart.setOption({
                grid: this.mini ? { left: 3, right: 3, top: 8, bottom: 2 } : { left: 54, right: 20, top: 22, bottom: 35 },
                tooltip: { trigger: 'axis' },
                xAxis: { type: 'category', show: !this.mini, data: this.points.map(row => this.mini ? row.date.slice(5) : row.date.slice(0, 7)) },
                yAxis: { type: 'value', show: !this.mini, scale: true },
                series: [{ type: 'line', data: this.points.map(row => Number(row[this.field])), smooth: false, symbol: this.points.length > 1 && this.mini ? 'none' : 'circle', symbolSize: this.mini ? 5 : 8, lineStyle: { color: '#3287ff', width: 2 }, itemStyle: { color: '#3287ff' }, areaStyle: { color: 'rgba(50,135,255,.12)' }}]
            }, true)
        }
    }
}
</script>
<style scoped>
.platform-trend { width: 100%; height: 190px; }
.platform-trend--mini { height: 100%; min-height: 35px; }
.platform-trend__empty { display: flex; align-items: center; justify-content: center; min-height: 36px; height: 100%; color: #91a2b8; font-size: 12px; }
</style>
