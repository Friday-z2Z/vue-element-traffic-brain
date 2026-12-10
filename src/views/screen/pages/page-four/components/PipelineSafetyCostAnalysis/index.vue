<template>
    <ScreenModule hide-icon title="安全事故与维护成本分析" fill class="pipeline-safety-cost-analysis">
        <div class="pipeline-safety-cost-analysis__stats">
            <div v-for="item in viewStats" :key="item.label" class="pipeline-safety-cost-analysis__stat">
                <div class="pipeline-safety-cost-analysis__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="pipeline-safety-cost-analysis__stat-body">
                    <div class="pipeline-safety-cost-analysis__stat-label">{{ item.label }}</div>
                    <div class="pipeline-safety-cost-analysis__stat-bottom">
                        <div class="pipeline-safety-cost-analysis__stat-value">
                            {{ item.value }}<span>{{ item.unit }}</span>
                        </div>
                        <div class="pipeline-safety-cost-analysis__stat-change">▲ {{ item.change }}</div>
                    </div>
                </div>
            </div>
        </div>
        <div ref="chart" class="pipeline-safety-cost-analysis__chart" />
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import * as echarts from 'echarts/lib/echarts'
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { stats, months, accidentRates } from './data'

const AREA_COLOR = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: 'rgba(255, 156, 38, 0.28)' },
    { offset: 1, color: 'rgba(255, 156, 38, 0.02)' }
])

export default {
    name: 'PipelineSafetyCostAnalysis',
    components: { ScreenModule },
    mixins: [EChartMixin, industryRecords],
    data() {
        return {
            stats,
            months,
            accidentRates
        }
    },
    computed: {
        viewStats() {
            return this.shell(stats)
        }
    },
    watch: {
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
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'line' },
                    formatter: params => {
                        if (!params.length) return ''
                        return `${params[0].axisValue}<br />事故发生率：${params[0].value}%`
                    }
                }),
                legend: {
                    top: 0,
                    right: 0,
                    icon: 'rect',
                    itemWidth: 8,
                    itemHeight: 8,
                    textStyle: { color: '#7f97bd', fontSize: 12 }
                },
                grid: grid({ left: 8, right: 8, top: 30, bottom: 4 }),
                xAxis: categoryAxis(this.months, {
                    boundaryGap: false,
                    axisLine: { lineStyle: { color: '#d6e5f7' }},
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 100,
                    interval: 25,
                    axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12, formatter: value => `${value}%` }),
                    splitLine: splitLine('rgba(214,229,247,0.9)')
                }),
                series: [{
                    name: '事故发生率',
                    type: 'line',
                    smooth: true,
                    data: this.shell(this.accidentRates),
                    lineStyle: { width: 2.5, color: '#ff9c26' },
                    itemStyle: { color: '#ff9c26' },
                    areaStyle: { color: AREA_COLOR }
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
