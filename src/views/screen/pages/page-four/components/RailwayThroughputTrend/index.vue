<template>
    <ScreenModule hide-icon title="运输吞吐趋势" fill class="railway-throughput-trend">
        <template #extra>
            <div class="railway-throughput-trend__controls">
                <ScreenSegmenter
                    v-model="activeType"
                    variant="flat"
                    track-bg="#fff"
                    track-border="1px solid #BCDAFF"
                    track-radius="3px"
                    track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                    :options="typeOptions"
                    @change="handleTypeChange"
                />
                <ScreenSegmenter
                    v-model="activePeriod"
                    variant="flat"
                    track-bg="#fff"
                    track-border="1px solid #BCDAFF"
                    track-radius="3px"
                    track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                    :options="periodOptions"
                    @change="handlePeriodChange"
                />
            </div>
        </template>
        <div class="railway-throughput-trend__chart-wrap">
            <div class="railway-throughput-trend__unit">单位/万人</div>
            <div ref="chart" class="railway-throughput-trend__chart" />
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { seriesByKey, years } from './data'

export default {
    name: 'RailwayThroughputTrend',
    components: {
        ScreenModule,
        ScreenSegmenter
    },
    mixins: [EChartMixin, industryRecords],
    data() {
        return {
            years,
            activeType: 'passenger',
            activePeriod: 'year',
            typeOptions: [
                { label: '旅客', value: 'passenger' },
                { label: '货物', value: 'freight' }
            ],
            periodOptions: [
                { label: '年', value: 'year' },
                { label: '月', value: 'month' }
            ]
        }
    },
    watch: {
        activeType() {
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
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        handleTypeChange() {
            this.renderChart()
        },
        handlePeriodChange() {
            this.renderChart()
        },
        renderChart() {
            if (!this.chart) return
            this.chart.setOption(this.getOption(), true)
        },
        getOption() {
            const key = `${this.activeType}_${this.activePeriod}`
            const packed = this.shapedChart(this.years, seriesByKey[key] || seriesByKey.passenger_year)
            const series = packed.series
            return {
                animationDuration: 600,
                color: ['#2F6BFF', '#8DBCF7'],
                tooltip: tooltip({
                    axisPointer: { type: 'line' },
                    formatter: params => {
                        if (!params.length) return ''
                        return [params[0].axisValue, ...params.map(
                            point => `${point.marker}${point.seriesName}：${point.value}`
                        )].join('<br />')
                    }
                }),
                legend: {
                    data: series.map(item => item.name),
                    icon: 'roundRect',
                    itemWidth: 10,
                    itemHeight: 10,
                    textStyle: { color: '#7f97bd', fontSize: 12 }
                },
                grid: grid({ left: 8, right: 12, top: 32, bottom: 4, containLabel: true }),
                xAxis: categoryAxis(packed.names, {
                    boundaryGap: false,
                    axisLine: { lineStyle: { color: '#d6e5f7' }},
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 12 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 700,
                    interval: 100,
                    axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }),
                    splitLine: splitLine('rgba(214,229,247,0.7)')
                }),
                series: series.map(item => ({
                    name: item.name,
                    type: 'line',
                    smooth: true,
                    symbol: 'none',
                    data: item.data,
                    lineStyle: { width: 2 },
                    itemStyle: { color: item.color },
                    areaStyle: { color: item.area }
                }))
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
