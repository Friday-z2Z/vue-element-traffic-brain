<template>

    <div ref="wrap" class="district-analysis-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { entryAnimation, grid, tooltip } from '@/views/screen/utils/chartOption'

export default {
    name: 'DistrictAnalysisChart',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Object,
            required: true
        },
        categories: {
            type: Array,
            required: true
        }
    },
    watch: {
        data: 'renderChart'
    },
    mounted() {
        // 等容器有实际尺寸再初始化，避免按 0 尺寸绘制后只剩最终状态、入场动画被吃掉
        this.initChartWhenReady(this.$refs.wrap, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const districts = this.data.districts
            const maxTotal = Math.max(...districts.map(item => item.total), 1)
            // 条形从左侧基线长出：每行一段错峰
            const anim = entryAnimation()

            // 小数值用开方压缩，让低值也有可辨识的长度；标签/tooltip 仍显示真实值。
            // 首段至少保留 24 个坐标单位，避免矮柱的左端圆角被 ECharts 压掉。
            const visualValues = districts.map(item => {
                if (!item.total) return item.segments.map(() => 0)
                const visualTotal = Math.sqrt(item.total / maxTotal) * 800
                const values = item.segments.map(part => part.value)
                const firstVisual = (values[0] / item.total) * visualTotal
                if (firstVisual < 24 && visualTotal > 24) {
                    const restSum = values.slice(1).reduce((sum, value) => sum + value, 0)
                    const restVisual = visualTotal - 24
                    return values.map((value, index) =>
                        index === 0 ? 24 : (restSum ? (value / restSum) * restVisual : 0)
                    )
                }
                const factor = visualTotal / item.total
                return values.map(value => value * factor)
            })

            const visualTotals = visualValues.map(values => values.reduce((sum, value) => sum + value, 0))
            const lastVisibleIndex = visualValues.map(values => {
                for (let i = values.length - 1; i >= 0; i--) {
                    if (values[i] > 0) return i
                }
                return -1
            })

            const series = this.categories.map((category, index) => {
                const data = districts.map((item, districtIndex) => {
                    const value = visualValues[districtIndex][index] || 0
                    const isFirst = index === 0 && value > 0
                    const isLastFull = index === lastVisibleIndex[districtIndex] && visualTotals[districtIndex] >= 799
                    if (!isFirst && !isLastFull) return value

                    const borderRadius = isFirst && isLastFull
                        ? [5, 5, 5, 5]
                        : (isFirst ? [5, 0, 0, 5] : [0, 5, 5, 0])
                    return { value, itemStyle: { color: category.color, borderRadius }}
                })
                return {
                    name: category.name,
                    type: 'bar',
                    stack: 'district',
                    data,
                    barWidth: 9,
                    showBackground: index === 0,
                    backgroundStyle: index === 0
                        ? { color: 'rgba(148, 180, 220, 0.3)', borderRadius: 5 }
                        : undefined,
                    itemStyle: { color: category.color },
                    emphasis: { disabled: true },
                    tooltip: { show: index === 0 },
                    ...anim
                }
            })

            series.push({
                type: 'scatter',
                data: districts.map((item, index) => [800, index]),
                clip: false,
                symbol: 'circle',
                symbolSize: 1,
                itemStyle: { color: 'transparent' },
                label: {
                    show: true,
                    position: 'right',
                    distance: 8,
                    color: '#1b2438',
                    fontSize: 12,
                    fontWeight: 700,
                    formatter: params => districts[params.dataIndex].totalText
                },
                tooltip: { show: false },
                z: 10
            })

            this.chart.setOption({
                ...anim,
                legend: {
                    type: 'plain',
                    top: 0,
                    left: 0,
                    width: '100%',
                    itemWidth: 8,
                    itemHeight: 8,
                    itemGap: 10,
                    textStyle: { color: '#3a5a8c', fontSize: 12 },
                    data: this.categories.map(item => item.name)
                },
                grid: grid({ left: 4, right: 40, top: 60, bottom: -6 }),
                tooltip: tooltip({
                    axisPointer: { type: 'none' },
                    formatter: params => {
                        const item = districts[params[0].dataIndex]
                        return `${item.name}<br/>合计：${item.totalText}`
                    }
                }),
                xAxis: {
                    type: 'value',
                    max: 800,
                    show: false
                },
                yAxis: {
                    type: 'category',
                    inverse: true,
                    boundaryGap: false,
                    data: districts.map(item => item.name),
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: { color: '#243c60', fontSize: 12, fontWeight: 500 }
                },
                series
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.district-analysis-chart {
    width: 100%;
    height: 100%;
}
</style>
