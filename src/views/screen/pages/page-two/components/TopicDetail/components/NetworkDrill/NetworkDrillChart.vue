<template>
    <div ref="chart" class="network-drill-chart" :style="{ height: `${height}px` }" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { DRILL_PALETTE } from './palette'

const AXIS_LABEL = { color: '#8AA0BE', fontSize: 11 }
const SPLIT_LINE = { lineStyle: { color: '#EDF3FB' }}

/**
 * 明细弹窗图表：按原型 fdChart 的 kind 渲染折线 / 柱状 / 横向条形 / 环形饼图。
 * panel 由父组件解析（trend 已按粒度取好 x / series），本组件只负责画。
 */
export default {
    name: 'NetworkDrillChart',
    mixins: [EChartMixin],
    props: {
        panel: {
            type: Object,
            required: true
        },
        height: {
            type: Number,
            default: 300
        }
    },
    watch: {
        panel: {
            deep: true,
            handler() {
                this.renderChart()
            }
        },
        height() {
            if (this.chart) this.resizeChart()
        }
    },
    mounted() {
        this.initChartWhenReady(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.clear()
            this.chart.setOption(this.buildOption(), true)
        },
        buildOption() {
            const kind = this.panel.kind
            if (kind === 'pie') return this.pieOption()
            if (kind === 'hbar') return this.hbarOption()
            return this.axisOption()
        },
        // ── 折线 / 柱状（含柱线双轴）──────────────────────────────
        axisOption() {
            const panel = this.panel
            const x = panel.x || []
            const series = panel.series || []
            const isLineKind = panel.kind === 'line'
            const mixed = series.some(item => item.type === 'line') && series.some(item => item.type !== 'line')

            const chartSeries = series.map((item, index) => {
                const color = item.color || DRILL_PALETTE[index % DRILL_PALETTE.length]
                const type = item.type || (isLineKind ? 'line' : 'bar')
                if (type === 'line') {
                    return {
                        name: item.name,
                        type: 'line',
                        smooth: true,
                        symbol: 'circle',
                        symbolSize: 7,
                        itemStyle: { color },
                        lineStyle: { width: 2.4, color },
                        areaStyle: mixed ? undefined : { color: this.areaGradient(color) },
                        yAxisIndex: mixed ? 1 : 0,
                        data: item.data || []
                    }
                }
                const values = item.data || []
                const hasNegative = values.some(value => Number(value) < 0)
                return {
                    name: item.name,
                    type: 'bar',
                    barMaxWidth: series.length > 1 ? 16 : 22,
                    itemStyle: { color, borderRadius: [4, 4, 0, 0] },
                    // 负值柱（如同比变化量）圆角朝下
                    data: hasNegative
                        ? values.map(value => ({
                            value,
                            itemStyle: { color, borderRadius: Number(value) < 0 ? [0, 0, 4, 4] : [4, 4, 0, 0] }
                        }))
                        : values,
                    yAxisIndex: 0
                }
            })

            const valueAxis = {
                type: 'value',
                axisLabel: AXIS_LABEL,
                splitLine: SPLIT_LINE,
                axisLine: { show: false },
                axisTick: { show: false }
            }

            return {
                color: DRILL_PALETTE,
                tooltip: { ...this.tooltipStyle(), trigger: 'axis', axisPointer: { type: 'shadow' }},
                grid: { left: 8, right: mixed ? 20 : 14, top: 20, bottom: 4, containLabel: true },
                xAxis: {
                    type: 'category',
                    data: x,
                    axisLine: { lineStyle: { color: '#DCE8F8' }},
                    axisTick: { show: false },
                    axisLabel: { ...AXIS_LABEL, interval: x.length <= 8 ? 0 : 'auto', hideOverlap: true }
                },
                yAxis: mixed
                    ? [valueAxis, { ...valueAxis, splitLine: { show: false }, axisLabel: { ...AXIS_LABEL, color: '#F89533' }}]
                    : [valueAxis],
                series: chartSeries
            }
        },
        // ── 横向条形（监测预警正常率 / 违规率）──────────────────────
        hbarOption() {
            const panel = this.panel
            const series = panel.series || []
            const values = (series[0] && series[0].data) || []
            const items = (panel.x || [])
                .map((name, index) => ({ name, value: Number(values[index]) || 0 }))
                .sort((a, b) => b.value - a.value)
                .reverse()
            const color = panel.color || DRILL_PALETTE[0]
            const unit = /%/.test(panel.title || '') ? '%' : ''

            return {
                tooltip: { ...this.tooltipStyle(), trigger: 'axis', axisPointer: { type: 'shadow' }},
                grid: { left: 8, right: 46, top: 6, bottom: 4, containLabel: true },
                xAxis: {
                    type: 'value',
                    axisLabel: AXIS_LABEL,
                    splitLine: SPLIT_LINE,
                    axisLine: { show: false },
                    axisTick: { show: false }
                },
                yAxis: {
                    type: 'category',
                    data: items.map(item => item.name),
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: { color: '#5A7397', fontSize: 11, width: 168, overflow: 'truncate' }
                },
                series: [
                    {
                        name: (series[0] && series[0].name) || '',
                        type: 'bar',
                        barMaxWidth: 12,
                        itemStyle: { color, borderRadius: [0, 4, 4, 0] },
                        label: {
                            show: true,
                            position: 'right',
                            color: '#334155',
                            fontSize: 11,
                            formatter: `{c}${unit}`
                        },
                        data: items.map(item => item.value)
                    }
                ]
            }
        },
        // ── 环形饼图 ───────────────────────────────────────────
        pieOption() {
            const raw = this.panel.data || []
            const items = raw.map((item, index) => ({
                name: item.name,
                value: Number(item.value) || 0,
                itemStyle: { color: item.color || DRILL_PALETTE[index % DRILL_PALETTE.length] }
            }))
            const total = items.reduce((sum, item) => sum + item.value, 0)
            const percents = items.map(item => (total ? (item.value / total) * 100 : 0))
            // 项数少且都占一定比例时用外置引线标签，否则右侧图例（与原型的取舍一致）
            const outside = items.length > 0 && items.length <= 5 && Math.min(...percents) >= 6
            const percentTotal = total >= 99 && total <= 101
            const center = outside ? '50%' : '36%'
            const percentMap = {}
            items.forEach((item, index) => {
                percentMap[item.name] = percents[index]
            })

            return {
                tooltip: {
                    ...this.tooltipStyle(),
                    trigger: 'item',
                    formatter: params => `${params.name}：${Number(params.value).toLocaleString('en-US')}（${params.percent}%）`
                },
                title: {
                    text: percentTotal ? '100%' : total.toLocaleString('en-US'),
                    subtext: percentTotal ? '' : '合计',
                    left: center,
                    top: outside ? '44%' : '43%',
                    textAlign: 'center',
                    textVerticalAlign: 'middle',
                    textStyle: { color: '#182438', fontSize: 19, fontWeight: 700 },
                    subtextStyle: { color: '#8CA3C4', fontSize: 11 }
                },
                legend: outside
                    ? { show: false }
                    : {
                        type: 'scroll',
                        orient: 'vertical',
                        right: 0,
                        top: 'middle',
                        itemWidth: 9,
                        itemHeight: 9,
                        itemGap: 10,
                        icon: 'roundRect',
                        textStyle: { color: '#5A7397', fontSize: 11 },
                        formatter: name => `${name}  ${percentMap[name].toFixed(1)}%`
                    },
                series: [
                    {
                        type: 'pie',
                        radius: outside ? ['42%', '66%'] : ['44%', '68%'],
                        center: [center, '50%'],
                        avoidLabelOverlap: true,
                        itemStyle: { borderColor: '#FFFFFF', borderWidth: 2 },
                        label: {
                            show: outside,
                            color: '#526D91',
                            fontSize: 11,
                            overflow: 'break',
                            width: 120,
                            formatter: params => `${params.name}\n${params.percent.toFixed(1)}%`
                        },
                        labelLine: {
                            show: outside,
                            length: 10,
                            length2: 12,
                            lineStyle: { color: '#C9D9EC' }
                        },
                        data: items
                    }
                ]
            }
        },
        tooltipStyle() {
            return {
                backgroundColor: 'rgba(255, 255, 255, 0.98)',
                borderColor: '#DCE8F8',
                borderWidth: 1,
                padding: [8, 12],
                textStyle: { color: '#334155', fontSize: 12 },
                extraCssText: 'box-shadow: 0 8px 24px rgba(28, 66, 132, 0.16); border-radius: 6px;'
            }
        },
        areaGradient(color) {
            return {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                    { offset: 0, color: this.withAlpha(color, 0.22) },
                    { offset: 1, color: this.withAlpha(color, 0.02) }
                ]
            }
        },
        withAlpha(color, alpha) {
            if (/^#[0-9a-f]{6}$/i.test(color)) {
                const r = parseInt(color.slice(1, 3), 16)
                const g = parseInt(color.slice(3, 5), 16)
                const b = parseInt(color.slice(5, 7), 16)
                return `rgba(${r}, ${g}, ${b}, ${alpha})`
            }
            return color
        }
    }
}
</script>

<style lang="scss" scoped>
.network-drill-chart {
    width: 100%;
    min-width: 0;
}
</style>
