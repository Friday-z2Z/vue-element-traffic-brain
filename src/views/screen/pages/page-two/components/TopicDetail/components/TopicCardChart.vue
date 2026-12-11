<template>
    <div ref="chartEl" class="topic-card-chart" :style="{ height }" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const SERIES_COLORS = ['#2D7CFF', '#F89533', '#22C4A3', '#7C5CFF']

// 专题卡片通用图：后端 chart.kind 支持 bar / hbar / line / mix，
// 饼图由调用方换成 Pie3DChart，这里只处理直角坐标系图形。
export default {
    name: 'TopicCardChart',
    mixins: [EChartMixin],
    props: {
        payload: { type: Object, default: null },
        height: { type: String, default: '100%' }
    },
    watch: {
        payload() {
            this.render()
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chartEl, () => this.render())
    },
    methods: {
        seriesOf(chart) {
            if (!chart) return []
            if (Array.isArray(chart.series) && chart.series.length) return chart.series
            if (Array.isArray(chart.data)) {
                return [{
                    name: chart.title || '数值',
                    data: chart.data.map(item => (item && item.value !== undefined ? item.value : item))
                }]
            }
            return []
        },
        render() {
            const el = this.$refs.chartEl
            const chart = this.payload
            if (!el || !chart || !this.chart) return
            const kind = chart.kind || 'bar'
            const horizontal = kind === 'hbar'
            const labels = chart.x || chart.labels || []
            const series = this.seriesOf(chart)
            const values = []
            series.forEach(item => {
                (item.data || []).forEach(value => values.push(Number(value) || 0))
            })
            const max = Math.max(1, ...values)
            const step = Math.max(1, Math.ceil(max / 4))
            const axisLabel = { color: '#4a5b7d', fontSize: 10 }
            const category = categoryAxis(labels, { axisLabel: { ...axisLabel, interval: 0 }})
            const value = valueAxis({ max: step * 4, interval: step, axisLabel })
            this.chart.setOption({
                grid: grid({ left: 8, right: 12, top: series.length > 1 ? 26 : 14, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                legend: series.length > 1
                    ? {
                        right: 0,
                        top: 0,
                        itemWidth: 10,
                        itemHeight: 6,
                        textStyle: { fontSize: 10 },
                        data: series.map(item => item.name)
                    }
                    : undefined,
                xAxis: horizontal ? value : category,
                yAxis: horizontal ? categoryAxis(labels, { inverse: true, axisLabel }) : value,
                series: series.map((item, index) => {
                    const color = item.color || SERIES_COLORS[index % SERIES_COLORS.length]
                    const type = item.type || (kind === 'line' ? 'line' : 'bar')
                    if (type === 'line') {
                        return {
                            name: item.name,
                            type: 'line',
                            smooth: true,
                            symbol: 'circle',
                            symbolSize: 4,
                            data: (item.data || []).map(value => Number(value) || 0),
                            lineStyle: { width: 2, color },
                            itemStyle: { color }
                        }
                    }
                    return {
                        name: item.name,
                        type: 'bar',
                        barMaxWidth: 12,
                        data: (item.data || []).map(value => Number(value) || 0),
                        itemStyle: { color, borderRadius: [2, 2, 0, 0] }
                    }
                })
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.topic-card-chart {
    width: 100%;
    min-height: 90px;
}
</style>
