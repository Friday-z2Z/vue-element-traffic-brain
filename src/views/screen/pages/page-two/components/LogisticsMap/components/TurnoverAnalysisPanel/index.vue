<template>
    <ScreenPanel fill class="turnover-analysis" title="周转量分析" :body-padding="14">
        <template #extra>
            <span class="turnover-analysis__subtitle">公路/水路年度周转量对比</span>
        </template>

        <div class="turnover-analysis__stats">
            <div v-for="(item, index) in stats" :key="item.key" class="turnover-analysis__stat">
                <span :class="['turnover-analysis__icon', { 'is-alt': index === 1 }]">
                    <img :src="item.icon" :alt="item.label">
                </span>
                <div class="turnover-analysis__info">
                    <span class="turnover-analysis__label">{{ item.label }}</span>
                    <div class="turnover-analysis__value">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                </div>
            </div>
        </div>

        <div ref="chart" class="turnover-analysis__chart" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { turnoverStats, turnoverYears, turnoverSeries } from './data'

export default {
    name: 'TurnoverAnalysisPanel',
    components: { ScreenPanel },
    mixins: [EChartMixin],
    data() {
        return {
            stats: turnoverStats,
            years: turnoverYears,
            seriesConfig: turnoverSeries
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return

            const series = this.seriesConfig.map(item => ({
                name: item.name,
                type: 'line',
                data: item.data,
                smooth: false,
                symbol: 'emptyCircle',
                symbolSize: 8,
                label: valueLabel({
                    color: item.color,
                    formatter: params => params.value.toLocaleString()
                }),
                itemStyle: { color: item.color },
                lineStyle: { color: item.color, width: 2 },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: item.area[0] },
                            { offset: 1, color: item.area[1] }
                        ]
                    }
                }
            }))

            this.chart.setOption({
                tooltip: tooltip({
                    formatter: params => {
                        const rows = params.map(item => `${item.marker}${item.seriesName}：${item.value.toLocaleString()} 亿吨公里`)
                        return `${params[0].axisValue} 年<br />${rows.join('<br />')}`
                    }
                }),
                legend: {
                    top: 0,
                    right: 0,
                    icon: 'circle',
                    itemWidth: 8,
                    itemHeight: 8,
                    itemGap: 16,
                    textStyle: { color: '#243c60', fontSize: 12 }
                },
                grid: grid({ left: 0, right: 10, top: 34, bottom: 4 }),
                xAxis: categoryAxis(this.years, {
                    boundaryGap: false,
                    axisLabel: { color: '#4a5b7d', fontSize: 12 }
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 12000,
                    interval: 2000,
                    name: '亿吨公里',
                    nameGap: 8,
                    nameTextStyle: { color: '#424f6a', fontSize: 12, align: 'left' },
                    axisLabel: {
                        color: '#4a5b7d',
                        fontSize: 12,
                        formatter: value => value.toLocaleString()
                    }
                }),
                series
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
