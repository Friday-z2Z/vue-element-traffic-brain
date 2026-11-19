<template>
    <ScreenModule title="运力规模总览" gap="8px">
        <template #extra>
            <el-select v-model="year" size="small" popper-class="screen-select-dropdown" class="capacity-overview__year">
                <el-option label="2026年" value="2026" />
                <el-option label="2025年" value="2025" />
            </el-select>
        </template>

        <div ref="chart" class="capacity-overview__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const normal = [5200, 4800, 4600, 4700, 5000, 5200, 5400, 5600, 5800, 5500, 5200, 5000]
const expired = [300, 320, 280, 350, 400, 300, 360, 420, 450, 400, 380, 340]
const added = [220, 180, 160, 280, 320, 240, 200, 420, 450, 300, 260, 180]

// 顶部浅色带：作为堆叠的最后一层，宽度、位置与柱体完全一致，避免切面错位
const topBand = normal.map(() => 160)

export default {
    name: 'CapacityOverview',
    components: { ScreenModule },
    data() {
        return { year: '2026', chart: null }
    },
    mounted() {
        const el = this.$refs.chart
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
        if (this.$refs.chart && this.$Erd) this.$Erd.uninstall(this.$refs.chart)
        if (this.chart) {
            this.chart.dispose()
            this.chart = null
        }
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption({
                legend: {
                    top: 0,
                    left: 0,
                    itemWidth: 9,
                    itemHeight: 9,
                    itemGap: 14,
                    textStyle: { color: '#3a5a8c', fontSize: 12 },
                    data: ['资质正常', '资质过期', '新增']
                },
                grid: { left: 8, right: 8, top: 28, bottom: 0, containLabel: true },
                tooltip: {
                    trigger: 'axis',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderColor: '#b9d3f5',
                    textStyle: { color: '#424f6a', fontSize: 12 }
                },
                xAxis: {
                    type: 'category',
                    data: months,
                    axisLine: { lineStyle: { color: '#a9c6ee' }},
                    axisTick: { show: false },
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                },
                yAxis: [
                    {
                        type: 'value',
                        min: 0,
                        max: 9000,
                        interval: 3000,
                        axisLine: { show: false },
                        axisTick: { show: false },
                        axisLabel: { color: '#4a5b7d', fontSize: 10 },
                        splitLine: { lineStyle: { color: 'rgba(150, 183, 232, 0.28)', type: 'dashed' }}
                    },
                    {
                        type: 'value',
                        min: 0,
                        max: 675,
                        interval: 225,
                        axisLine: { show: false },
                        axisTick: { show: false },
                        axisLabel: { color: '#4a5b7d', fontSize: 10 },
                        splitLine: { show: false }
                    }
                ],
                series: [
                    {
                        name: '资质正常',
                        type: 'bar',
                        stack: 'capacity',
                        data: normal,
                        barWidth: 18,
                        itemStyle: {
                            color: {
                                type: 'linear',
                                x: 0,
                                y: 0,
                                x2: 1,
                                y2: 0,
                                colorStops: [
                                    { offset: 0, color: '#40B4A5' },
                                    { offset: 0.78, color: '#40B4A5' },
                                    { offset: 0.78, color: '#2E9187' },
                                    { offset: 1, color: '#2E9187' }
                                ]
                            }
                        },
                        z: 2
                    },
                    {
                        name: '资质过期',
                        type: 'bar',
                        stack: 'capacity',
                        data: expired,
                        barWidth: 18,
                        itemStyle: {
                            color: {
                                type: 'linear',
                                x: 0,
                                y: 0,
                                x2: 1,
                                y2: 0,
                                colorStops: [
                                    { offset: 0, color: '#FFAF63' },
                                    { offset: 0.78, color: '#FFAF63' },
                                    { offset: 0.78, color: '#E08F42' },
                                    { offset: 1, color: '#E08F42' }
                                ]
                            }
                        },
                        z: 3
                    },
                    {
                        name: '顶面',
                        type: 'bar',
                        stack: 'capacity',
                        data: topBand,
                        barWidth: 18,
                        itemStyle: {
                            color: {
                                type: 'linear',
                                x: 0,
                                y: 0,
                                x2: 1,
                                y2: 0,
                                colorStops: [
                                    { offset: 0, color: '#FFC17A' },
                                    { offset: 0.78, color: '#FFC17A' },
                                    { offset: 0.78, color: '#E89A4A' },
                                    { offset: 1, color: '#E89A4A' }
                                ]
                            }
                        },
                        tooltip: { show: false },
                        z: 4
                    },
                    {
                        name: '新增',
                        type: 'line',
                        yAxisIndex: 1,
                        data: added,
                        smooth: false,
                        symbol: 'emptyCircle',
                        lineStyle: { width: 2, color: '#2D87FF' },
                        itemStyle: { color: '#2D87FF' },
                        z: 5
                    }
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
