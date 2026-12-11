<template>
    <div ref="chart" class="approval-workload-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

// 类目数超过该值视为密集模式（如执法主体 24 家机构），标签/柱宽按带宽自适应
const DENSE_NAME_LIMIT = 6
// 密集模式下标签截短长度：先去掉「宁波市」前缀与全角括号备注再截断加省略号
const SHORT_NAME_LENGTH = 8
const shortenOrgName = (name) => {
    const text = String(name)
        .replace(/^宁波市/, '')
        .replace(/（[^）]*）$/, '')
    return text.length > SHORT_NAME_LENGTH ? `${text.slice(0, SHORT_NAME_LENGTH)}…` : text
}

export default {
    name: 'ApprovalWorkloadChart',
    mixins: [EChartMixin],
    props: {
        config: {
            type: Object,
            required: true
        }
    },
    watch: { config: { deep: true, handler() { this.renderChart() } }},
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const {
                names,
                values,
                color = '#22C7A5',
                max,
                interval,
                unit = '件'
            } = this.config
            // 密集类目下固定 20px 柱宽会互相重叠、全部标签强制显示会糊成一片：
            // 柱宽改按类目带宽自适应，标签截短 + 重叠自动隐藏（完整名称在 tooltip 中）
            const dense = names.length > DENSE_NAME_LIMIT
            this.chart.setOption({
                animationDuration: 800,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const item = params.find(p => p.value && p.value[4] === 1)
                        if (!item) return ''
                        return `${item.axisValue}<br />${item.marker}${item.value[2]} ${unit}`
                    }
                }),
                grid: grid({ left: 4, right: 8, top: 16, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(names, {
                    axisLine: { lineStyle: { color: '#a9c6ee' }},
                    axisLabel: axisLabel(dense ? {
                        fontSize: 9,
                        interval: 0,
                        rotate: 45,
                        width: 64,
                        overflow: 'truncate',
                        hideOverlap: true,
                        formatter: shortenOrgName
                    } : { fontSize: 10, interval: 0, rotate: 40 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max,
                    interval,
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine()
                }),
                series: [
                    bar3DSeries({
                        name: '处罚量分布情况',
                        data: values,
                        color,
                        barWidth: dense ? '65%' : 20,
                        label: dense ? false : { color }
                    })
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.approval-workload-chart {
    width: 100%;
    height: 100%;
}
</style>
