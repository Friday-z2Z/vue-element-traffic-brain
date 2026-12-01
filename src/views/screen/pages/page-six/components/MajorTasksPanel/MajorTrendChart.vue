<template>
    <div ref="chart" class="major-trend-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import { axisLabel, categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

export default {
    name: 'MajorTrendChart',
    mixins: [EChartMixin],
    props: {
        config: {
            type: Object,
            required: true
        },
        // 所在页签是否可见：page-six 会提前挂载其它页签（visibility: hidden），
        // 隐藏期间不画，切到该页签时再画，3D 柱体的入场动画才看得到
        active: {
            type: Boolean,
            default: true
        }
    },
    watch: {
        active(val) {
            if (val) this.renderChart()
        },
        config: {
            handler() {
                this.renderChart()
            },
            deep: true
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => {
            if (this.active) this.renderChart()
        })
    },
    methods: {
        buildTooltip(params) {
            if (!params || !params.length) return ''
            const index = params[0].dataIndex
            const { weeks, inProgress, completed, totals } = this.config
            const row = (color, label, value) => `<div style="display:flex;align-items:center;line-height:20px;">
                <span style="width:8px;height:8px;margin-right:6px;border-radius:2px;background:${color};"></span>
                <span style="flex:1;color:#5b7295;">${label}</span>
                <span style="margin-left:18px;color:#1b2438;font-weight:600;">${value}</span>
            </div>`
            return `<div style="min-width:136px;">
                <div style="margin-bottom:4px;color:#243c60;font-weight:600;">${weeks[index] || ''}</div>
                ${row('#c9d9ee', '总数', totals[index])}
                ${row('#2D87FF', '进行中', inProgress[index])}
                ${row('#FFC13F', '已办结', completed[index])}
            </div>`
        },
        renderChart() {
            if (!this.chart) return
            const { weeks, totals, inProgress, completed } = this.config

            this.chart.setOption({
                animationDuration: 700,
                animationEasing: 'cubicOut',
                tooltip: tooltip({
                    formatter: params => this.buildTooltip(params)
                }),
                // 空对象即 ECharts 默认图例（顶部居中、默认可点击）
                legend: {},
                // 顶部留出图例 + 顶面尖角 + 柱顶数值
                grid: grid({ left: 4, right: 12, top: 42, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(weeks, {
                    axisLabel: axisLabel({ fontSize: 12, color: '#5b7295' })
                }),
                yAxis: valueAxis({
                    min: 0,
                    splitNumber: 5,
                    max: value => Math.ceil((Math.max(value.max, 4) * 1.18) / 10) * 10,
                    axisLabel: axisLabel({ fontSize: 12, color: '#5b7295' })
                }),
                series: [
                    {
                        // 只占图例与 tooltip 口径：总数 = 进行中 + 已办结，不单独绘制柱体
                        name: '总数',
                        type: 'custom',
                        encode: { x: 0, y: 1 },
                        data: totals.map((value, index) => [index, value, value, 0, 1]),
                        renderItem: () => ({ type: 'group', children: [] }),
                        itemStyle: { color: '#c9d9ee' },
                        z: 1
                    },
                    bar3DSeries({
                        name: '进行中',
                        data: inProgress,
                        color: '#2D87FF',
                        legendColor: '#2D87FF',
                        z: 2
                    }),
                    bar3DSeries({
                        name: '已办结',
                        data: completed,
                        base: inProgress,
                        color: '#FFC13F',
                        legendColor: '#FFC13F',
                        // 已办结叠在进行中之上，柱顶数值即当周总数
                        label: { formatter: (raw, top) => top },
                        z: 3
                    })
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.major-trend-chart {
    flex: 1 1 auto;
    width: 100%;
    min-height: 0;
}
</style>
