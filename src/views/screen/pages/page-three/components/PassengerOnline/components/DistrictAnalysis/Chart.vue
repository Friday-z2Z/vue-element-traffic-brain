<template>
    <div ref="wrap" class="district-analysis-chart" />
</template>

<script>
export default {
    name: 'DistrictAnalysisChart',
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
    data() {
        return { chart: null }
    },
    watch: {
        data: 'renderChart'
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
            const districts = this.data.districts
            const maxTotal = Math.max(...districts.map(item => item.total), 1)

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
                    // 只有铺满轨道时，最右侧可见段才补右圆角；未铺满保持方口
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
                    // 不固定 barCategoryGap，间隔随容器高度自动分配
                    barWidth: 9,
                    // 第一组画贯穿整行的浅蓝圆角轨道
                    showBackground: index === 0,
                    backgroundStyle: index === 0
                        ? { color: 'rgba(148, 180, 220, 0.3)', borderRadius: 5 }
                        : undefined,
                    itemStyle: { color: category.color },
                    emphasis: { disabled: true },
                    tooltip: { show: index === 0 },
                    animationDuration: 500
                }
            })

            // 数值固定在轨道最右侧，不随彩色段长度移动
            series.push({
                type: 'scatter',
                data: districts.map((item, index) => [800, index]),
                // 允许标签画在坐标轴范围外（轨道右侧）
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
                    formatter: params => districts[params.dataIndex].total
                },
                tooltip: { show: false },
                z: 10
            })

            this.chart.setOption({
                animationDuration: 500,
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
                // 顶部为 ECharts 自带 legend 留出空间
                grid: { left: 4, right: 40, top: 60, bottom: -6, containLabel: true },
                tooltip: {
                    trigger: 'axis',
                    axisPointer: { type: 'none' },
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderColor: '#b9d3f5',
                    textStyle: { color: '#424f6a', fontSize: 12 },
                    formatter: params => {
                        const item = districts[params[0].dataIndex]
                        return `${item.name}<br/>合计：${item.total}`
                    }
                },
                xAxis: {
                    type: 'value',
                    // 轨道固定到 800，彩色段占比与图中一致，右侧留出浅蓝轨道
                    max: 800,
                    show: false
                },
                yAxis: {
                    type: 'category',
                    inverse: true,
                    // 不让类目轴在首尾各留半格空白，让柱子铺满画布高度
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
