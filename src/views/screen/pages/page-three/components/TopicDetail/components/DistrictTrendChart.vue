<template>
    <div ref="chart" class="district-trend-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import * as echarts from 'echarts/core'

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

const buildThumb = color => {
    const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">',
        '<defs>',
        '<radialGradient id="t" cx="68%" cy="28%" r="75%">',
        '<stop offset="0%" stop-color="rgba(255,255,255,0.95)"/>',
        `<stop offset="30%" stop-color="${color}"/>`,
        `<stop offset="72%" stop-color="${color}"/>`,
        '</radialGradient>',
        '</defs>',
        `<circle cx="11" cy="11" r="9" fill="${color}" opacity="0.35"/>`,
        '<circle cx="11" cy="11" r="6" fill="url(#t)"/>',
        '</svg>'
    ].join('')
    return `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export default {
    name: 'DistrictTrendChart',
    mixins: [EChartMixin],
    props: {
        name: { type: String, default: '数量' },
        values: { type: Array, required: true },
        // 横轴标签（默认 12 个月）
        labels: { type: Array, default: () => months },
        color: { type: String, default: '#2D7CFF' },
        // max/interval 为 0 时按数据自适应
        max: { type: Number, default: 0 },
        interval: { type: Number, default: 0 }
    },
    watch: {
        values() {
            this.render()
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (!this.chart) return
            const data = this.values
            const labels = this.labels.length ? this.labels : months
            const peak = Math.max(...data, 0)
            const step = this.interval > 0 ? this.interval : Math.max(Math.ceil(peak / 4), 1)
            const top = this.max > 0 ? this.max : step * 4
            this.chart.setOption({
                animationDuration: 600,
                grid: grid({ left: 0, right: 6, top: 16, bottom: 0, containLabel: true }),
                tooltip: tooltip({
                    axisPointer: { type: 'line' },
                    formatter: params => `${params[0].axisValue}<br />${params[0].marker}${params[0].seriesName}：${params[0].value}`
                }),
                xAxis: categoryAxis(labels, { axisLabel: axisLabel({ interval: 0 }) }),
                yAxis: valueAxis({
                    min: 0,
                    max: Math.max(top, peak + step),
                    interval: step,
                    axisLabel: axisLabel(),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: this.name,
                    type: 'line',
                    smooth: true,
                    symbol: buildThumb(this.color),
                    symbolSize: 10,
                    data,
                    lineStyle: { color: this.color, width: 2.5 },
                    itemStyle: { color: this.color },
                    areaStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: this.color + '55' },
                            { offset: 1, color: 'rgba(255,255,255,0.02)' }
                        ])
                    },
                    z: 3
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.district-trend-chart {
    flex: 1 1 auto;
    min-height: 0;
}
</style>
