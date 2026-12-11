<template>
    <div ref="chart" class="economic-development-trend" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { trendSeries, trendYears } from './data'

export default {
    name: 'EconomicDevelopmentTrend',
    mixins: [EChartMixin],
    props: {
        years: { type: Array, default: () => trendYears },
        seriesData: { type: Array, default: () => trendSeries }
    },
    computed: {
        trendMax() {
            const nums = []
            ;(this.seriesData || []).forEach(item => (item.data || []).forEach(value => {
                if (typeof value === 'number') nums.push(value)
            }))
            if (!nums.length || Math.max.apply(null, nums) <= 100) return 100
            return undefined
        }
    },
    watch: {
        years() {
            this.renderChart()
        },
        seriesData() {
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
            return {
                animationDuration: 700,
                tooltip: {
                    trigger: 'axis',
                    backgroundColor: 'rgba(255,255,255,0.96)',
                    borderColor: '#bcdaff',
                    borderWidth: 1,
                    textStyle: { color: '#243352', fontSize: 12 }
                },
                legend: {
                    top: 0,
                    right: 8,
                    itemWidth: 10,
                    itemHeight: 10,
                    icon: 'roundRect',
                    textStyle: { color: '#7f97bd', fontSize: 12 }
                },
                grid: {
                    left: 48,
                    right: 18,
                    top: 30,
                    bottom: 24
                },
                xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: this.years,
                    axisLine: { lineStyle: { color: '#d6e5f7' }},
                    axisTick: { show: false },
                    axisLabel: { color: '#7089b2', fontSize: 12 }
                },
                yAxis: {
                    type: 'value',
                    min: 0,
                    max: this.trendMax,
                    interval: this.trendMax ? 25 : undefined,
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: {
                        color: '#7f97bd',
                        fontSize: 12,
                        formatter: value => `${value}万`
                    },
                    splitLine: { lineStyle: { color: 'rgba(214,229,247,0.7)', type: 'dashed' }}
                },
                series: this.seriesData.map(item => ({
                    name: item.name,
                    type: 'line',
                    smooth: true,
                    symbol: 'circle',
                    symbolSize: 6,
                    data: item.data,
                    lineStyle: { width: 2, color: item.color },
                    itemStyle: { color: item.color },
                    ...(item.area ? { areaStyle: { color: item.area }} : {})
                }))
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
