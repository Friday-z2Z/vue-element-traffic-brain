<template>
    <div ref="chart" class="activity-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'

export default {
    name: 'ActivityChart',
    mixins: [EChartMixin],
    props: {
        points: { type: Array, default: () => [] },
        type: { type: String, default: 'bar' },
        pieUnit: { type: String, default: '列' }
    },
    watch: {
        points: { deep: true, handler() { this.renderChart() } },
        type() { this.renderChart() }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const pie = this.type === 'pie'
            const total = this.points.reduce((sum, point) => sum + (Number(point.value) || 0), 0)
            this.chart.setOption(pie ? {
                color: ['#1b2438', '#1b6fd0', '#2c87ff', '#5aa9ff', '#8fc4ff', '#b1d1fc', '#d7e9ff', '#5284d5', '#a8cced', '#657aa4'],
                tooltip: { trigger: 'item', formatter: `{b}: {c} ${this.pieUnit} ({d}%)` },
                title: { text: String(total), subtext: this.pieUnit === '列' ? '轨道列车' : '开行列次', left: '33%', top: '40%', textAlign: 'center', textStyle: { fontSize: 14, color: '#22304c' }, subtextStyle: { fontSize: 11, color: '#7187a5' }, itemGap: 3 },
                legend: { type: 'scroll', orient: 'vertical', right: 0, top: 'center', itemWidth: 8, itemHeight: 8, itemGap: 3, textStyle: { color: '#4a5b7d', fontSize: 10 }, formatter: name => { const item = this.points.find(p => p.name === name); const value = Number(item && item.value) || 0; return `${name}   ${value}${this.pieUnit}   ${total ? (value / total * 100).toFixed(1) : '0'}%` } },
                series: [{ type: 'pie', radius: ['42%', '68%'], center: ['33%', '50%'], label: { show: false }, data: this.points.map(p => ({ name: p.name, value: p.value })) }]
            } : {
                color: ['#2d87ff'],
                tooltip: { trigger: 'axis' },
                grid: { left: 45, right: 12, top: 20, bottom: 30 },
                xAxis: { type: 'category', data: this.points.map(p => p.label), axisLabel: { color: '#4a5b7d', fontSize: 10 }, axisTick: { show: false }},
                yAxis: { type: 'value', min: 0, axisLabel: { color: '#4a5b7d', fontSize: 10 }, splitLine: { lineStyle: { color: '#e5eefb' }}},
                series: [{ type: this.type, data: this.points.map(p => p.value), barMaxWidth: 26, connectNulls: false, label: { show: this.type === 'bar', position: 'top', color: '#2d87ff', fontSize: 10 }}]
            }, true)
        }
    }
}
</script>

<style scoped>
.activity-chart { width: 100%; height: 180px; }
</style>
