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
import { bar3DSeries } from '@/views/screen/utils/bar3d'

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const normal = [5200, 4800, 4600, 4700, 5000, 5200, 5400, 5600, 5800, 5500, 5200, 5000]
const expired = [300, 320, 280, 350, 400, 300, 360, 420, 450, 400, 380, 340]
const added = [220, 180, 160, 280, 320, 240, 200, 420, 450, 300, 260, 180]
const topBand = normal.map(() => 160)

export default {
    name: 'CapacityOverview',
    components: { ScreenFilterBar, ScreenModule },
    mixins: [EChartMixin],
    data() {
        return { year: '2026' }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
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
                tooltip: tooltip({
                    formatter: params => {
                        const rows = params
                            .filter(p => p.seriesName !== '顶面')
                            .map(p => {
                                const value = Array.isArray(p.value) ? p.value[2] : p.value
                                return `${p.marker}${p.seriesName}：${value}`
                            })
                        return rows.length ? `${params[0].axisValue}<br />${rows.join('<br />')}` : ''
                    }
                }),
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
                    bar3DSeries({
                        name: '资质正常',
                        data: normal,
                        color: '#40B4A5',
                        barWidth: 22,
                        solid: true,
                        z: 2
                    }),
                    bar3DSeries({
                        name: '资质过期',
                        data: expired,
                        base: normal,
                        color: '#FFAF63',
                        barWidth: 22,
                        solid: true,
                        z: 3
                    }),
                    bar3DSeries({
                        name: '顶面',
                        data: topBand,
                        base: normal.map((value, index) => value + expired[index]),
                        color: '#FFC17A',
                        barWidth: 22,
                        solid: true,
                        // 堆叠柱只在最顶端显示一次合计，段内不再标数值
                        label: {
                            color: '#1b3a63',
                            formatter: (raw, top, index) => normal[index] + expired[index]
                        },
                        z: 4,
                        seriesTooltip: { show: false }
                    }),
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
