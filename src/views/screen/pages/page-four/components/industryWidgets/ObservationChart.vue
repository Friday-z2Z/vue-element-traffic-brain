<template>
    <div ref="chart" class="industry-observation-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const COLORS = ['#2E6BE6', '#DE9A2C', '#17B7A8', '#8B5CF6', '#E5534B', '#22B8D8']

function numberOrNull(value) {
    if (value === null || value === undefined || value === '') return null
    const num = Number(value)
    return Number.isNaN(num) ? null : num
}

function buildModel(rows) {
    const usable = (rows || []).filter(row => row && row.dataQuality !== 'missing')
    const axisKey = ['periodLabel', 'dimensionName', 'subjectName', 'regionName', 'name'].find(key => {
        return usable.some(row => row[key])
    }) || 'name'
    const categories = []
    usable.forEach(row => {
        const name = row[axisKey] || '—'
        if (categories.indexOf(name) === -1) categories.push(name)
    })
    const metrics = []
    usable.forEach(row => {
        const name = row.metricName || '观测值'
        if (metrics.indexOf(name) === -1) metrics.push(name)
    })
    const series = metrics.map(name => ({
        name,
        unit: (usable.find(row => (row.metricName || '观测值') === name && row.valueUnit) || {}).valueUnit || '',
        data: categories.map(category => {
            const hit = usable.find(row => (row[axisKey] || '—') === category && (row.metricName || '观测值') === name)
            return hit ? numberOrNull(hit.value) : null
        })
    }))
    const timed = axisKey === 'periodLabel'
    const pie = !timed && metrics.length === 1 && categories.length > 0 && categories.length <= 8 && usable.some(row => numberOrNull(row.share) !== null)
    return { categories, series, pie, usable, axisKey }
}

export default {
    name: 'ObservationChart',
    mixins: [EChartMixin],
    props: {
        rows: { type: Array, default: () => [] }
    },
    watch: {
        rows() {
            this.renderChart(true)
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart(replay = false) {
            if (!this.chart) return
            if (replay) this.chart.clear()
            this.chart.setOption(this.getOption(), true)
        },
        getOption() {
            const model = buildModel(this.rows)
            if (model.pie) return this.pieOption(model)
            const line = model.axisKey === 'periodLabel' && model.series.some(item => /率|比|指数/.test(item.name))
            return {
                color: COLORS,
                animationDuration: 600,
                tooltip: tooltip({
                    formatter: params => {
                        const list = Array.isArray(params) ? params : [params]
                        const rows = list.filter(item => item.value != null).map(item => {
                            const unit = (model.series[item.seriesIndex] && model.series[item.seriesIndex].unit) || ''
                            return `${item.marker}${item.seriesName}：${item.value}${unit}`
                        })
                        return rows.length ? `${list[0].axisValue}<br />${rows.join('<br />')}` : ''
                    }
                }),
                legend: {
                    top: 0,
                    right: 0,
                    itemWidth: 10,
                    itemHeight: 8,
                    textStyle: { color: '#7f97bd', fontSize: 11 }
                },
                grid: grid({ left: 8, right: 8, top: 28, bottom: 0 }),
                xAxis: categoryAxis(model.categories, {
                    axisLabel: axisLabel({ fontSize: 10, interval: 0 })
                }),
                yAxis: valueAxis({
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine()
                }),
                series: model.series.map(item => ({
                    name: item.name,
                    type: line ? 'line' : 'bar',
                    data: item.data,
                    barMaxWidth: 16,
                    smooth: line,
                    connectNulls: false
                }))
            }
        },
        pieOption(model) {
            const metric = model.series[0]
            return {
                color: COLORS,
                animationDuration: 600,
                tooltip: tooltip({
                    trigger: 'item',
                    formatter: params => `${params.name}<br />${params.value}${metric.unit || ''} · ${params.percent}%`
                }),
                series: [{
                    type: 'pie',
                    radius: ['46%', '72%'],
                    center: ['50%', '54%'],
                    label: { color: '#4a5b7d', fontSize: 11 },
                    data: model.categories.map((name, index) => ({
                        name,
                        value: metric.data[index]
                    })).filter(item => item.value != null)
                }]
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.industry-observation-chart {
    width: 100%;
    height: 100%;
    min-height: 0;
}
</style>
