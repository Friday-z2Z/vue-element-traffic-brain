<template>
    <div ref="chart" class="logistics-drill-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const COLORS = ['#2c87ff', '#2dbfb4', '#7c6cf5', '#f0555f', '#ffb033', '#38c3d6', '#6aa5f5', '#9b6fe8', '#35c8c8', '#ef4b5b']

export default {
    name: 'LogisticsDrillChart',
    mixins: [EChartMixin],
    props: {
        config: { type: Object, required: true }
    },
    watch: {
        config: {
            deep: true,
            handler() {
                this.renderWhenReady()
            }
        }
    },
    mounted() {
        this.renderWhenReady()
    },
    methods: {
        renderWhenReady() {
            this.destroyChart()
            this.$nextTick(() => this.initChartWhenReady(this.$refs.chart, () => this.renderChart()))
        },
        renderChart() {
            if (!this.chart) return
            this.chart.setOption(this.buildOption(), true)
        },
        buildOption() {
            const config = this.config
            const base = {
                color: COLORS,
                animationDuration: 500,
                tooltip: tooltip({ trigger: config.kind === 'pie' ? 'item' : 'axis' }),
                legend: {
                    show: config.kind !== 'pie' && (config.series || []).length > 1,
                    top: 0,
                    right: 0,
                    icon: 'circle',
                    itemWidth: 8,
                    itemHeight: 8,
                    itemGap: 14,
                    textStyle: { color: '#52657a', fontSize: 11 }
                }
            }
            if (config.kind === 'pie') {
                return {
                    ...base,
                    tooltip: tooltip({ trigger: 'item', formatter: '{b}<br/>{c}（{d}%）' }),
                    legend: {
                        type: 'scroll', orient: 'vertical', right: 0, top: 'middle',
                        itemWidth: 8, itemHeight: 8, textStyle: { color: '#52657a', fontSize: 11 }
                    },
                    series: [{
                        type: 'pie', radius: ['42%', '68%'], center: ['34%', '50%'],
                        label: { color: '#52657a', fontSize: 11, formatter: '{d}%' },
                        data: config.data || []
                    }]
                }
            }
            const horizontal = config.kind === 'hbar'
            const category = categoryAxis(config.x || [], {
                inverse: horizontal,
                axisLabel: { color: '#52657a', fontSize: 11, interval: 0, rotate: !horizontal && (config.x || []).length > 8 ? 28 : 0 }
            })
            const value = valueAxis({
                min: 0,
                name: config.unit || '',
                nameTextStyle: { color: '#7f97bd', fontSize: 11 },
                axisLabel: { color: '#52657a', fontSize: 11, formatter: val => Number(val).toLocaleString() }
            })
            return {
                ...base,
                grid: grid({ left: horizontal ? 4 : 8, right: 16, top: 30, bottom: 4, containLabel: true }),
                xAxis: horizontal ? value : category,
                yAxis: horizontal ? category : value,
                series: (config.series || []).map((item, index) => ({
                    name: item.name,
                    type: config.kind === 'line' ? 'line' : 'bar',
                    data: item.data,
                    smooth: false,
                    symbol: 'emptyCircle',
                    symbolSize: 6,
                    barMaxWidth: 18,
                    itemStyle: { color: item.color || COLORS[index % COLORS.length], borderRadius: horizontal ? [0, 3, 3, 0] : [3, 3, 0, 0] },
                    lineStyle: { width: 2 }
                }))
            }
        }
    }
}
</script>

<style scoped>
.logistics-drill-chart {
    width: 100%;
    height: 220px;
}
</style>
