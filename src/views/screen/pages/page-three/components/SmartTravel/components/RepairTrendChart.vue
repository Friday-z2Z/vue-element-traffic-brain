<template>
    <div ref="wrap" class="repair-trend-chart" :style="{ height }" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

export default {
    name: 'RepairTrendChart',
    mixins: [EChartMixin],
    props: {
        values: {
            type: Array,
            default: () => []
        },
        months: {
            type: Array,
            default: () => ['1月', '2月', '3月', '4月', '5月', '6月', '7月']
        },
        height: {
            type: String,
            default: '160px'
        },
        tone: {
            type: String,
            default: 'blue'
        },
        chartType: {
            type: String,
            default: 'line'
        },
        fitAxis: {
            type: Boolean,
            default: false
        },
        showLabel: {
            type: Boolean,
            default: true
        },
        detailTip: {
            type: Boolean,
            default: false
        },
        countLabel: {
            type: String,
            default: '月活数'
        },
        extraLabel: {
            type: String,
            default: '新增注册'
        }
    },
    watch: {
        values() {
            this.renderChart()
        },
        months() {
            this.renderChart()
        },
        tone() {
            this.renderChart()
        },
        chartType() {
            this.renderChart()
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.wrap, () => this.renderChart())
    },
    methods: {
        pointValue(item) {
            if (item && typeof item === 'object') return item.value
            return item
        },
        rateText(value) {
            const num = Number(value)
            if (value == null || value === '' || Number.isNaN(num)) return { text: '-', rise: false }
            const sign = num > 0 ? '+' : ''
            return { text: `${sign}${num}%`, rise: num > 0 }
        },
        detailFormatter(params) {
            const point = (params && params[0]) || {}
            const row = point.data && typeof point.data === 'object' ? point.data : {}
            const active = this.pointValue(row.value != null ? row : point.value)
            const yoy = this.rateText(row.yoy)
            const mom = this.rateText(row.mom)
            const registered = row.registered == null || row.registered === '' ? '-' : row.registered
            const yoyColor = yoy.rise ? '#f04867' : '#424f6a'
            const rowHtml = (label, value) => `<div style="display:flex;justify-content:space-between;gap:16px"><span>${label}</span><b>${value}</b></div>`
            return [
                `<div style="font-weight:700;margin-bottom:4px">${point.axisValue || ''}</div>`,
                rowHtml(this.countLabel, active == null ? '-' : active),
                rowHtml('环比', mom.text),
                rowHtml('同比', `<span style="color:${yoyColor}">${yoy.text}</span>`),
                rowHtml(this.extraLabel, registered)
            ].join('')
        },
        renderChart() {
            if (!this.chart) return
            const green = this.tone === 'green'
            const color = green ? '#2ec9a0' : '#117BF4'
            const data = (this.values || []).map(item => {
                if (item && typeof item === 'object') return item
                return item
            })
            const yAxis = this.fitAxis
                ? valueAxis({
                    min: 0,
                    scale: true,
                    axisLabel: { color: '#4a5b7d', fontSize: 11 }
                })
                : valueAxis({
                    min: 0,
                    max: 100,
                    interval: 20,
                    axisLabel: { color: '#4a5b7d', fontSize: 11 }
                })
            this.chart.setOption({
                grid: grid({ left: 0, right: 16, top: 16, bottom: 0, containLabel: true }),
                tooltip: tooltip(this.detailTip ? {
                    trigger: 'axis',
                    appendToBody: true,
                    confine: false,
                    extraCssText: 'z-index:4000;min-width:132px;padding:8px 10px;',
                    formatter: params => this.detailFormatter(params)
                } : {}),
                xAxis: categoryAxis(this.months, {
                    boundaryGap: this.chartType === 'bar',
                    axisLabel: { color: '#4a5b7d', fontSize: 11 }
                }),
                yAxis,
                series: [this.chartType === 'bar' ? {
                    type: 'bar',
                    data,
                    barMaxWidth: 24,
                    label: this.showLabel ? valueLabel({ color }) : { show: false },
                    itemStyle: { color }
                } : {
                    type: 'line',
                    data,
                    smooth: false,
                    symbol: 'circle',
                    symbolSize: 8,
                    label: this.showLabel ? valueLabel({ color }) : { show: false },
                    itemStyle: { color, borderColor: '#fff', borderWidth: 2 },
                    lineStyle: { width: 2, color },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: green
                                ? [
                                    { offset: 0, color: 'rgba(46, 201, 160, 0.45)' },
                                    { offset: 1, color: 'rgba(46, 201, 160, 0.05)' }
                                ]
                                : [
                                    { offset: 0, color: 'rgba(17, 123, 244, 0.28)' },
                                    { offset: 1, color: 'rgba(17, 123, 244, 0.02)' }
                                ]
                        }
                    }
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.repair-trend-chart {
    width: 100%;
    overflow: hidden;
}
</style>
