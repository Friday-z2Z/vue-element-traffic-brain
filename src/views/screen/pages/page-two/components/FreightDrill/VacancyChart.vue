<template>
    <div ref="chart" class="vacancy-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

// 停车位空置率对比（港内/外部）双系列柱状图，原型见 物畅其流-交互原型 parkSituation 面板
export default {
    name: 'VacancyChart',
    mixins: [EChartMixin],
    props: {
        // [{ name: 停车场名称, inside: 港内空置率(%), external: 外部空置率(%) }]，缺失值为 null（柱不绘制）
        lots: {
            type: Array,
            required: true
        }
    },
    watch: {
        lots() {
            this.renderChart(true)
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次打开弹窗时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart(replay = false) {
            if (!this.chart) return
            if (replay) this.chart.clear()
            this.chart.setOption(this.buildOption(), true)
        },
        buildOption() {
            const names = this.lots.map(item => item.name)
            const values = this.lots.flatMap(item => [item.inside, item.external]).filter(value => value != null)
            const max = Math.max(...values, 10)
            const step = Math.ceil(max / 4)
            return {
                animationDuration: 600,
                legend: {
                    top: 0,
                    itemWidth: 10,
                    itemHeight: 10,
                    itemGap: 16,
                    textStyle: { color: '#5b7295', fontSize: 12 }
                },
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const name = params[0] ? this.$Echarts.format.encodeHTML(params[0].axisValue) : ''
                        const details = params.filter(item => item.value != null)
                            .map(item => `${item.marker}${item.seriesName.replace('停车位空置率', '')} ${item.value}%`)
                        return [name, ...details].join('<br />')
                    }
                }),
                grid: grid({ left: 24, right: 12, top: 34, bottom: 0 }),
                xAxis: categoryAxis(names, { axisLabel: axisLabel({ fontSize: 10, interval: 'auto', hideOverlap: true, rotate: 25, formatter: value => value.length > 6 ? value.slice(0, 6) + '…' : value }) }),
                yAxis: valueAxis({
                    min: 0,
                    max: step * 4,
                    interval: step,
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [
                    {
                        name: '港内停车位空置率(%)',
                        type: 'bar',
                        barMaxWidth: 12,
                        itemStyle: { color: '#2F6BFF', borderRadius: [3, 3, 0, 0] },
                        data: this.lots.map(item => item.inside)
                    },
                    {
                        name: '外部停车位空置率(%)',
                        type: 'bar',
                        barMaxWidth: 12,
                        itemStyle: { color: '#FF9D5C', borderRadius: [3, 3, 0, 0] },
                        data: this.lots.map(item => item.external)
                    }
                ]
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.vacancy-chart {
    width: 100%;
    height: 100%;
}
</style>
