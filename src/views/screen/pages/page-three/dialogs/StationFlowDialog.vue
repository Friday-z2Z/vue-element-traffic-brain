<template>
    <ScreenDialog :visible.sync="currentVisible" :title="station || '客运站点'" subtitle="旅客发送量 · 万人次" :width="680">
        <div class="rx-dialog">
            <div class="rx-dialog__tabs">
                <button type="button" :class="['rx-dialog__tab', { 'is-on': grain === 'month' }]" @click="grain = 'month'">月度</button>
                <button type="button" :class="['rx-dialog__tab', { 'is-on': grain === 'year' }]" @click="grain = 'year'">年度</button>
            </div>
            <div ref="chart" class="station-flow__chart" />
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { stationFlow } from './stationData'

export default {
    name: 'StationFlowDialog',
    components: { ScreenDialog },
    mixins: [EChartMixin],
    props: {
        visible: { type: Boolean, default: false },
        station: { type: String, default: '' }
    },
    data() {
        return { grain: 'month' }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        }
    },
    watch: {
        visible(value) {
            if (!value) {
                this.destroyChart()
                return
            }
            this.$nextTick(() => this.draw())
        },
        station() {
            if (this.visible) this.draw()
        },
        grain() {
            if (this.visible) this.draw()
        }
    },
    methods: {
        draw() {
            const el = this.$refs.chart
            if (!el) return
            if (!this.chart) this.initChart(el)
            const flow = stationFlow(this.station || '宁波客运中心')
            const currentSum = flow.current.reduce((sum, value) => sum + value, 0)
            const previousSum = flow.previous.reduce((sum, value) => sum + value, 0)
            const month = this.grain === 'month'
            this.chart.setOption({
                tooltip: tooltip(),
                legend: { top: 0, right: 0, textStyle: { color: '#5d7194', fontSize: 12 }},
                grid: grid({ left: 8, right: 8, top: 28, bottom: 0 }),
                xAxis: categoryAxis(month ? flow.months : ['2023年', '2024年']),
                yAxis: valueAxis(),
                series: month ? [
                    { name: '2024年', type: 'line', smooth: true, data: flow.current, color: '#2C87FF' },
                    { name: '2023年', type: 'line', smooth: true, data: flow.previous, color: '#9CC0E8' }
                ] : [
                    { name: '旅客发送量(万人次)', type: 'bar', barWidth: 28, data: [Number(previousSum.toFixed(2)), Number(currentSum.toFixed(2))], color: '#1B6FD0' }
                ]
            }, true)
            this.chart.resize()
        }
    }
}
</script>

<style lang="scss" scoped>
@import './table.scss';

.station-flow__chart {
    height: 260px;
}
</style>
