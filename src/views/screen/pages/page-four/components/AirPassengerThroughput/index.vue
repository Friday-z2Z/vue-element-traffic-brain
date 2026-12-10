<template>
    <ScreenModule hide-icon title="航空旅客吞吐量" fill class="air-passenger-throughput">
        <template #extra>
            <DrillMore title="航空旅客吞吐量" subtitle="机场与航线覆盖" :tabs="drillTabs">
                <div class="air-passenger-throughput__controls">
                    <ScreenSegmenter
                        v-model="activeGroup"
                        variant="flat"
                        size="small"
                        track-bg="#fff"
                        track-border="1px solid #bcdaff"
                        track-radius="4px"
                        track-padding="2px"
                        item-radius="3px"
                        :options="groupOptions"
                    />
                    <ScreenSegmenter
                        v-model="activePeriod"
                        variant="flat"
                        size="small"
                        track-bg="#fff"
                        track-border="1px solid #bcdaff"
                        track-radius="4px"
                        track-padding="2px"
                        item-radius="3px"
                        :options="periodOptions"
                    />
                </div>
            </DrillMore>
        </template>
        <div ref="chart" class="air-passenger-throughput__chart" />
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import * as echarts from 'echarts/lib/echarts'
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import DrillMore from '../industryWidgets/DrillMore'
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { groupOptions, periodOptions, chartData } from './data'

const AREA_COLOR = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: 'rgba(47, 107, 255, 0.28)' },
    { offset: 1, color: 'rgba(47, 107, 255, 0.02)' }
])

export default {
    name: 'AirPassengerThroughput',
    components: {
        ScreenModule,
        ScreenSegmenter,
        DrillMore
    },
    mixins: [EChartMixin, industryRecords],
    props: {
        drillTabs: { type: Array, default: () => [] }
    },
    data() {
        return {
            groupOptions,
            periodOptions,
            activeGroup: 'time',
            activePeriod: 'year'
        }
    },
    computed: {
        currentData() {
            const key = `${this.activeGroup}_${this.activePeriod}`
            return this.shell(chartData[key] || chartData.time_year)
        }
    },
    watch: {
        activeGroup() {
            this.renderChart()
        },
        activePeriod() {
            this.renderChart()
        },
        records() {
            this.renderChart()
        }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption(this.getOption(), true)
        },
        getOption() {
            const data = this.currentData
            return {
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'line' },
                    formatter: params => {
                        if (!params.length) return ''
                        return [params[0].axisValue, ...params.map(
                            point => `${point.marker}${point.seriesName}：${point.value.toLocaleString('en-US')}`
                        )].join('<br />')
                    }
                }),
                grid: grid({ left: 8, right: 8, top: 30, bottom: 4 }),
                xAxis: categoryAxis(data.categories, {
                    boundaryGap: false,
                    axisLine: { lineStyle: { color: '#d6e5f7' }},
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: data.max,
                    interval: data.interval,
                    axisLabel: axisLabel({
                        color: '#7089b2',
                        fontSize: 12,
                        formatter: value => value.toLocaleString('en-US')
                    }),
                    splitLine: splitLine('rgba(214,229,247,0.9)')
                }),
                series: [{
                    name: '旅客吞吐量',
                    type: 'line',
                    smooth: true,
                    symbol: 'none',
                    data: data.values,
                    lineStyle: { width: 2.5, color: '#2f6bff' },
                    itemStyle: { color: '#2f6bff' },
                    areaStyle: { color: AREA_COLOR }
                }]
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
