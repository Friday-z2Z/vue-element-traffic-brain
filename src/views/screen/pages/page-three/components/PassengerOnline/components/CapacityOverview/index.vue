<template>
    <ScreenModule title="运力规模总览" gap="8px">
        <template #extra>
            <ScreenFilterBar>
                <el-select v-model="year" size="mini" popper-class="screen-select-dropdown" class="capacity-overview__year">
                    <el-option label="2026年" value="2026" />
                    <el-option label="2025年" value="2025" />
                </el-select>
            </ScreenFilterBar>
        </template>

        <div ref="chart" class="capacity-overview__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenFilterBar, ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const normal = [5200, 4800, 4600, 4700, 5000, 5200, 5400, 5600, 5800, 5500, 5200, 5000]
const expired = [300, 320, 280, 350, 400, 300, 360, 420, 450, 400, 380, 340]
const added = [220, 180, 160, 280, 320, 240, 200, 420, 450, 300, 260, 180]
const topBand = normal.map(() => 160)

const cappedGradient = (main, dark) => ({
    type: 'linear',
    x: 0,
    y: 0,
    x2: 1,
    y2: 0,
    colorStops: [
        { offset: 0, color: main },
        { offset: 0.78, color: main },
        { offset: 0.78, color: dark },
        { offset: 1, color: dark }
    ]
})

export default {
    name: 'CapacityOverview',
    components: { ScreenFilterBar, ScreenModule },
    mixins: [EChartMixin],
    data() {
        return { year: '2026' }
    },
    mounted() {
        this.initChart(this.$refs.chart)
        this.renderChart()
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption({
                // data 仅用于排除辅助系列“顶面”
                legend: {
                    left: 0,
                    top: 0,
                    itemWidth: 14,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { fontSize: 11 },
                    data: ['资质正常', '资质过期', '新增']
                },
                grid: grid({ left: 8, right: 8, top: 28, bottom: 0 }),
                tooltip: tooltip(),
                xAxis: categoryAxis(months, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: [
                    valueAxis({
                        min: 0,
                        max: 9000,
                        interval: 3000,
                        axisLabel: { color: '#4a5b7d', fontSize: 10 }
                    }),
                    valueAxis({
                        min: 0,
                        max: 675,
                        interval: 225,
                        axisLabel: { color: '#4a5b7d', fontSize: 10 },
                        splitLine: { show: false }
                    })
                ],
                series: [
                    {
                        name: '资质正常',
                        type: 'bar',
                        stack: 'capacity',
                        data: normal,
                        barWidth: 18,
                        itemStyle: { color: cappedGradient('#40B4A5', '#2E9187') },
                        z: 2
                    },
                    {
                        name: '资质过期',
                        type: 'bar',
                        stack: 'capacity',
                        data: expired,
                        barWidth: 18,
                        itemStyle: { color: cappedGradient('#FFAF63', '#E08F42') },
                        z: 3
                    },
                    {
                        name: '顶面',
                        type: 'bar',
                        stack: 'capacity',
                        data: topBand,
                        barWidth: 18,
                        // 堆叠柱只在最顶端显示一次合计，段内不再标数值
                        label: valueLabel({
                            color: '#1b3a63',
                            distance: 6,
                            formatter: params => normal[params.dataIndex] + expired[params.dataIndex]
                        }),
                        itemStyle: { color: cappedGradient('#FFC17A', '#E89A4A') },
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
                        label: valueLabel({ color: '#2D87FF' }),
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
