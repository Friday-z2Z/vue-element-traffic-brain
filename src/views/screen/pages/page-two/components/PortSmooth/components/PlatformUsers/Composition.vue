<template>
    <div v-if="data.length" ref="chart" class="platform-composition" />
    <div v-else class="platform-composition__empty">暂无数据</div>
</template>
<script>
import * as echarts from 'echarts'

export default {
    name: 'PlatformUsersComposition',
    props: { rows: { type: Array, default: () => [] }},
    computed: { data() { return this.rows.filter(row => row.raw != null && Number.isFinite(Number(row.raw))).map(row => ({ name: row.name, value: Number(row.raw) })) } },
    watch: { rows: { handler() { this.$nextTick(this.draw) }, deep: true }},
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
            this.chart.setOption({ color: ['#3287ff', '#ff9a37', '#21c59a', '#80b5ff'], tooltip: { trigger: 'item' }, legend: { orient: 'vertical', right: 0, top: 'middle', textStyle: { fontSize: 11 }}, series: [{ type: 'pie', radius: ['50%', '72%'], center: ['32%', '50%'], label: { show: false }, data: this.data }] }, true)
        }
    }
}
</script>
<style scoped>
.platform-composition { height: 190px; width: 100%; }
.platform-composition__empty { display: flex; justify-content: center; align-items: center; height: 190px; color: #91a2b8; font-size: 12px; }
</style>
