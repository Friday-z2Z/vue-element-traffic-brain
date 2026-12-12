<template>
    <ScreenModule :title="title" gap="8px" class="bike-chart">
        <div v-if="!hasData" class="bike-chart__empty">-</div>
        <div v-show="hasData" ref="chart" class="bike-chart__canvas" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'

const vehicles = [
    { type: 'bike', prefix: 'bike', name: '单车', color: '#2D7CFF' },
    { type: 'electric', prefix: 'electricBike', name: '电单车', color: '#FFA730' }
]

export default {
    name: 'BikeChart',
    components: { ScreenModule },
    mixins: [EChartMixin],
    props: {
        title: { type: String, required: true },
        rows: { type: Array, default: () => [] },
        activeType: { type: String, default: 'total' },
        kind: { type: String, required: true }
    },
    computed: {
        series() {
            const region = this.kind === 'region'
            const field = this.kind === 'order' ? 'OrderCount' : 'MileageKm'
            return vehicles.filter(v => this.activeType === 'total' || v.type === this.activeType).map(v => ({
                name: v.name,
                type: region ? 'bar' : 'line',
                stack: region ? 'mileage' : undefined,
                smooth: !region,
                barMaxWidth: 22,
                itemStyle: { color: v.color },
                data: this.rows.map(row => row[v.prefix + field] == null ? null : Number(row[v.prefix + field]))
            }))
        },
        hasData() { return this.series.some(item => item.data.some(value => value != null)) }
    },
    watch: {
        series() { this.$nextTick(this.render) }
    },
    mounted() { this.initChartScheduled(this.$refs.chart, () => this.render()) },
    methods: {
        render() {
            if (!this.chart || !this.hasData) return
            this.resizeChart()
            const region = this.kind === 'region'
            const unit = this.kind === 'order' ? '单' : 'km'
            this.chart.setOption({
                legend: { top: 0, right: 0, textStyle: { fontSize: 11 }},
                grid: { left: 6, right: 16, top: 34, bottom: 6, containLabel: true },
                tooltip: {
                    trigger: 'axis',
                    valueFormatter: value => value == null ? '-' : Number(value).toLocaleString('zh-CN') + unit
                },
                xAxis: {
                    type: 'category',
                    data: this.rows.map(row => (region ? row.regionName : row.date) || '-'),
                    axisLabel: { rotate: region ? 30 : 0, fontSize: 11, formatter: v => region ? v : v.slice(5).replace('-', '.') }
                },
                yAxis: { type: 'value', axisLabel: { fontSize: 11 }},
                series: this.series
            }, true)
        }
    }
}
</script>

<style scoped>
.bike-chart { min-height: 180px; flex: 1 1 0; padding: 10px 12px; }
.bike-chart + .bike-chart { margin-top: 12px; }
.bike-chart__canvas { flex: 1 1 auto; min-height: 130px; }
.bike-chart__empty { text-align: center; padding: 45px; }
</style>
