<template>
    <ScreenModule hide-icon title="吞吐量分析" gap="8px" fill class="water-volume-analysis">
        <template #extra>
            <DrillMore title="吞吐量分析" subtitle="水路运量" :tabs="drillTabs">
                <ScreenSegmenter
                    v-model="activeMetric"
                    variant="flat"
                    size="small"
                    track-bg="#f7faff"
                    track-border="1px solid #bcdaff"
                    track-radius="4px"
                    track-padding="2px"
                    item-radius="3px"
                    :options="metricOptions"
                />
            </DrillMore>
        </template>
        <div class="water-volume-analysis__stats">
            <div v-for="item in viewStats" :key="item.label" class="water-volume-analysis__stat">
                <div class="water-volume-analysis__stat-label">{{ item.label }}</div>
                <div class="water-volume-analysis__stat-value">
                    {{ item.value }}<span>{{ item.unit }}</span>
                </div>
                <div class="water-volume-analysis__stat-change">▲ {{ item.change }}</div>
            </div>
        </div>
        <div ref="chart" class="water-volume-analysis__chart" />
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import DrillMore from '../industryWidgets/DrillMore'
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { months, stats, seriesByMetric } from './data'

export default {
    name: 'WaterVolumeAnalysis',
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
            activeMetric: 'volume',
            metricOptions: [
                { label: '货运量', value: 'volume' },
                { label: '周转量', value: 'turnover' }
            ]
        }
    },
    computed: {
        viewStats() {
            return this.shell(stats)
        }
    },
    watch: {
        activeMetric() {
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
            const series = this.shell(seriesByMetric[this.activeMetric] || seriesByMetric.volume)
            return {
                animationDuration: 600,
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
                    top: 0,
                    right: 0,
                    icon: 'roundRect',
                    itemWidth: 9,
                    itemHeight: 9,
                    textStyle: { color: '#7f97bd', fontSize: 12 }
                },
                grid: grid({ left: 4, right: 8, top: 26, bottom: 0 }),
                xAxis: categoryAxis(months, {
                    boundaryGap: false,
                    axisLine: { lineStyle: { color: '#d6e5f7' }},
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 200,
                    interval: 50,
                    axisLine: { show: false },
                    axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }),
                    splitLine: splitLine('rgba(214,229,247,0.8)')
                }),
                series: series.map(item => ({
                    name: item.name,
                    type: 'line',
                    smooth: true,
                    symbol: 'none',
                    data: item.data,
                    lineStyle: { width: 2, color: item.color },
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
