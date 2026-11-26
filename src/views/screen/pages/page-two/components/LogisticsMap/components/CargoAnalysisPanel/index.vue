<template>
    <ScreenPanel fill class="cargo-analysis" title="货运分析" :body-padding="14">
        <div class="cargo-analysis__stats">
            <div v-for="(item, index) in stats" :key="item.key" class="cargo-analysis__stat">
                <span :class="['cargo-analysis__icon', { 'is-alt': index === 1 }]">
                    <img :src="item.icon" :alt="item.label">
                </span>
                <div class="cargo-analysis__info">
                    <span class="cargo-analysis__label">{{ item.label }}</span>
                    <div class="cargo-analysis__value">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                </div>
            </div>
        </div>

        <div class="cargo-analysis__chart-title">
            <span>{{ chartTitle }}</span>
        </div>
        <div ref="chart" class="cargo-analysis__chart" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip } from '@/views/screen/utils/chartOption'
import { cargoStats, cargoChartTitle, cargoDirections, cargoSeries } from './data'

export default {
    name: 'CargoAnalysisPanel',
    components: { ScreenPanel },
    mixins: [EChartMixin],
    data() {
        return {
            stats: cargoStats,
            chartTitle: cargoChartTitle,
            directions: cargoDirections,
            seriesConfig: cargoSeries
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
                type: 'bar',
                barWidth: 12,
                barGap: '8%',
                barCategoryGap: '30%',
                data: item.data.map(point => ({
                    value: point.value,
                    itemStyle: {
                        color: point.color,
                        borderRadius: [0, 2, 2, 0]
                    },
                    label: {
                        show: true,
                        position: 'right',
                        fontSize: 12,
                        color: '#424f6a',
                        formatter: '{c}'
                    }
                }))
            }))

            this.chart.setOption({
                tooltip: tooltip({
                    formatter: params => {
                        const rows = params.map(item => `${item.marker}${item.seriesName}：${item.value.toLocaleString()}`)
                        return `${params[0].name}<br />${rows.join('<br />')}`
                    }
                }),
                grid: grid({ left: 0, right: 40, top: 6, bottom: 0 }),
                xAxis: {
                    type: 'value',
                    min: 0,
                    max: 15000,
                    interval: 3000,
                    axisLine: { lineStyle: { color: '#a9c6ee' }},
                    axisTick: { show: false },
                    axisLabel: {
                        color: '#4a5b7d',
                        fontSize: 12,
                        formatter: value => value.toLocaleString()
                    },
                    splitLine: {
                        show: true,
                        lineStyle: { color: 'rgba(150, 183, 232, 0.4)', type: 'dashed' }
                    }
                },
                yAxis: categoryAxis(this.directions, {
                    inverse: true,
                    axisLine: { show: false },
                    axisLabel: { color: '#243c60', fontSize: 13 },
                    splitLine: {
                        show: true,
                        lineStyle: { color: 'rgba(150, 183, 232, 0.4)', type: 'dashed' }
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
