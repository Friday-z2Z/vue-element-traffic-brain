<template>
    <ScreenDialog :visible.sync="currentVisible" :title="stationName || '客运站点'" subtitle="旅客发送量 · 人次" :width="680">
        <div class="rx-dialog">
            <div class="rx-dialog__tabs">
                <button type="button" :class="['rx-dialog__tab', { 'is-on': grain === 'month' }]" @click="grain = 'month'">月度</button>
                <button type="button" :class="['rx-dialog__tab', { 'is-on': grain === 'year' }]" @click="grain = 'year'">年度</button>
                <el-select
                    v-model="year"
                    size="mini"
                    popper-class="screen-select-dropdown"
                    class="station-flow__year"
                >
                    <el-option v-for="option in yearOptions" :key="option" :label="`${option}年`" :value="option" />
                </el-select>
            </div>
            <div v-if="loading" class="station-flow__empty">加载中…</div>
            <div v-else-if="!hasData" class="station-flow__empty">暂无数据</div>
            <div v-show="hasData" ref="chart" class="station-flow__chart" />
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { getCurrentYear } from '@/views/screen/utils/date'
import { loadStationTraffic } from '../travel/query'

export default {
    name: 'StationFlowDialog',
    components: { ScreenDialog },
    mixins: [EChartMixin],
    props: {
        visible: { type: Boolean, default: false },
        // 站点对象 { id, name }，来自 /v1/travel/passenger/stations（type=coach）列表
        station: { type: Object, default: null }
    },
    data() {
        return {
            grain: 'month',
            year: getCurrentYear(),
            loading: false,
            flow: null
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        stationName() {
            return (this.station && this.station.name) || (this.flow && this.flow.stationName) || ''
        },
        yearOptions() {
            const current = getCurrentYear()
            return [current, current - 1, current - 2]
        },
        hasData() {
            const flow = this.flow
            if (!flow) return false
            return flow.current.some(value => value !== null && value !== undefined) ||
                flow.previous.some(value => value !== null && value !== undefined)
        }
    },
    watch: {
        visible(value) {
            if (!value) {
                this.destroyChart()
                return
            }
            this.grain = 'month'
            this.year = getCurrentYear()
            this.load()
        },
        station() {
            if (this.visible) this.load()
        },
        grain() {
            if (this.visible) this.load()
        },
        year() {
            if (this.visible) this.load()
        }
    },
    methods: {
        async load() {
            const station = this.station
            if (!station || !station.id) {
                this.flow = null
                return
            }
            const token = `${station.id}|${this.grain}|${this.year}`
            this._loadToken = token
            this.loading = true
            const flow = await loadStationTraffic(station.id, { year: this.year, grain: this.grain })
            // 请求期间站点或查询条件已变化时丢弃过期结果
            if (this._loadToken !== token || !this.visible) return
            this.flow = flow
            this.loading = false
            this.$nextTick(() => this.draw())
        },
        draw() {
            const el = this.$refs.chart
            if (!el || !this.flow) return
            if (!this.chart) this.initChart(el)
            const { year, grain, labels, current, previous } = this.flow
            const month = grain === 'month'
            const series = month ? [
                { name: `${year}年`, type: 'line', smooth: true, connectNulls: true, data: current, color: '#2C87FF' },
                { name: `${year - 1}年`, type: 'line', smooth: true, connectNulls: true, data: previous, color: '#9CC0E8' }
            ] : [
                { name: '旅客发送量(人次)', type: 'bar', barWidth: 28, data: [previous[0], current[0]], color: '#1B6FD0' }
            ]
            this.chart.setOption({
                tooltip: tooltip(),
                legend: { top: 0, right: 0, textStyle: { color: '#5d7194', fontSize: 12 }},
                grid: grid({ left: 8, right: 8, top: 28, bottom: 0 }),
                xAxis: categoryAxis(month ? labels : [`${year - 1}年`, `${year}年`]),
                yAxis: valueAxis(),
                series
            }, true)
            this.chart.resize()
        }
    }
}
</script>

<style lang="scss" scoped>
@import './table.scss';

.station-flow__year {
    width: 96px;
    margin-left: auto;
}

.station-flow__chart {
    height: 260px;
}

.station-flow__empty {
    height: 260px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #7c8db5;
    font-size: 13px;
}
</style>
