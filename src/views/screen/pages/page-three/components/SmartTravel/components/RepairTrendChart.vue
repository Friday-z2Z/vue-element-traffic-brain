<template>
    <div ref="wrap" class="repair-trend-chart" :style="{ height }" />
</template>

<script>
export default {
    name: 'RepairTrendChart',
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
        }
    },
    data() {
        return { chart: null }
    },
    watch: {
        values() {
            this.renderChart()
        }
    },
    mounted() {
        const el = this.$refs.wrap
        if (!el) return
        this.chart = this.$Echarts.init(el, 'purple-light')
        this.$Erd.listenTo(el, () => {
            if (this.chart && el.offsetWidth > 0 && el.offsetHeight > 0) this.chart.resize()
        })
        this.renderChart()
    },
    activated() {
        this.$nextTick(() => {
            if (this.chart) this.chart.resize()
        })
    },
    beforeDestroy() {
        if (this.$refs.wrap && this.$Erd) this.$Erd.uninstall(this.$refs.wrap)
        if (this.chart) {
            this.chart.dispose()
            this.chart = null
        }
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption({
                grid: { left: 0, right: 8, top: 16, bottom: 0, containLabel: true },
                tooltip: {
                    trigger: 'axis',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderColor: '#b9d3f5',
                    textStyle: { color: '#424f6a', fontSize: 12 }
                },
                xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: this.months,
                    axisLine: { lineStyle: { color: '#a9c6ee' }},
                    axisTick: { show: false },
                    axisLabel: { color: '#4a5b7d', fontSize: 11 }
                },
                yAxis: {
                    type: 'value',
                    min: 0,
                    max: 100,
                    interval: 20,
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: { color: '#4a5b7d', fontSize: 11 },
                    splitLine: { lineStyle: { color: 'rgba(150, 183, 232, 0.28)', type: 'dashed' }}
                },
                series: [{
                    type: 'line',
                    data: this.values,
                    smooth: false,
                    symbol: 'emptyCircle',
                    itemStyle: { color: '#117BF4' },
                    lineStyle: { width: 2, color: '#117BF4' },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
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
