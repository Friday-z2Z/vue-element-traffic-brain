<template>
    <div ref="chart" class="cruise-taxi-area-chart" />
</template>

<script>
import * as echarts from 'echarts/lib/echarts'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { lighten, normalizeHex } from '@/views/screen/utils/pseudo3D'

// 横轴 mock（与订单量一致的一周维度，可通过 labels prop 覆盖，待接口确认后替换）
const chartDays = ['08.01', '08.02', '08.03', '08.04', '08.05', '08.06', '08.07']

// 右侧伪 3D 厚度：横向厚度、顶部斜切高度（像素），与甬路品质折线图一致
const THICKNESS = 12
const SKEW = 9

const hexToRgba = (hex, alpha) => {
    const n = normalizeHex(hex)
    const rgb = [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16))
    return `rgba(${rgb.join(', ')}, ${alpha})`
}

// 数据点符号：复刻甬路品质折线的立体球——右上高光→主题色 + 同色柔和光晕
const buildThumb = (base) => {
    const light = lighten(normalizeHex(base), 0.35)
    const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">',
        '<defs>',
        '<radialGradient id="t" cx="68%" cy="28%" r="75%">',
        '<stop offset="0%" stop-color="rgba(255,255,255,0.95)"/>',
        `<stop offset="30%" stop-color="${light}"/>`,
        `<stop offset="72%" stop-color="${base}"/>`,
        '</radialGradient>',
        '</defs>',
        `<circle cx="11" cy="11" r="9" fill="${base}" opacity="0.35"/>`,
        '<circle cx="11" cy="11" r="6" fill="url(#t)"/>',
        '</svg>'
    ].join('')
    return `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export default {
    name: 'CruiseTaxiAreaChart',
    mixins: [EChartMixin],
    props: {
        // 系列名（tooltip 展示用）
        name: {
            type: String,
            default: ''
        },
        values: {
            type: Array,
            required: true
        },
        // 横轴刻度（月度走势/时段分布等自定义类目）；默认沿用订单量的一周 mock
        // 横轴标签（默认一周维度，可传年份等自定义）
        labels: {
            type: Array,
            default: () => chartDays
        },
        // 数据点数值标签；点位密集的时段图可关闭
        showLabel: {
            type: Boolean,
            default: true
        },
        // 是否平滑曲线（甬路品质默认平滑，危险运输运行状态为折线）
        smooth: {
            type: Boolean,
            default: true
        },
        // 折线主题色（立体球/折线/面积渐变基色）
        lineColor: {
            type: String,
            default: '#2D87FF'
        },
        // 深色同系：数值标签、末端厚度切面
        darkColor: {
            type: String,
            default: '#1B63D9'
        },
        areaFrom: {
            type: String,
            default: 'rgba(45, 135, 255, 0.55)'
        },
        areaTo: {
            type: String,
            default: 'rgba(45, 135, 255, 0.04)'
        },
        // 纵轴刻度覆盖（如趟次趋势固定 7000~11000/1000）；不传时按数据 4 等分自适应
        min: {
            type: Number,
            default: null
        },
        max: {
            type: Number,
            default: null
        },
        interval: {
            type: Number,
            default: null
        }
    },
    watch: {
        values: {
            deep: true,
            handler: 'render'
        }
    },
    mounted() {
        // 图表创建排进分帧队列，与其他图表错帧出现
        this.initChartScheduled(this.$refs.chart, () => this.render(), undefined, el => echarts.init(el))
    },
    methods: {
        render() {
            if (this.chart) {
                this.chart.setOption(this.buildOption(), true)
            }
        },
        buildOption() {
            const values = this.values
            const labels = this.labels
            const lastIdx = labels.length - 1
            const lastVal = values[lastIdx]
            // 纵轴：传了刻度用刻度，否则按数据自适应 4 等分向上取整
            const step = this.interval || Math.max(Math.ceil(Math.max(...values, 0) / 4), 1)
            const axisMax = this.max != null ? this.max : step * 4
            const axisMin = this.min != null ? this.min : 0

            return {
                animationDuration: 700,
                grid: grid({ left: 2, right: 18, top: 28, bottom: 2 }),
                tooltip: tooltip(),
                xAxis: categoryAxis(labels, {
                    boundaryGap: false,
                    axisLine: { lineStyle: { color: hexToRgba(this.lineColor, 0.42) }},
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({
                    min: axisMin,
                    max: axisMax,
                    interval: step,
                    axisLabel: { color: '#4a5b7d', fontSize: 10 }
                }),
                series: [
                    {
                        name: this.name,
                        type: 'line',
                        smooth: this.smooth,
                        symbol: buildThumb(this.lineColor),
                        symbolSize: 12,
                        data: values,
                        label: this.showLabel ? valueLabel({ color: this.darkColor }) : { show: false },
                        lineStyle: { color: this.lineColor, width: 3 },
                        itemStyle: { color: this.lineColor },
                        areaStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: this.areaFrom },
                                { offset: 1, color: this.areaTo }
                            ])
                        },
                        z: 3
                    },
                    {
                        // 右侧厚度：在最后一点右侧向下补一个深色平行四边形，形成立体厚度
                        type: 'custom',
                        renderItem: (params, api) => {
                            const x = api.value(0)
                            const y = api.value(1)
                            const top = api.coord([x, y])
                            const bottom = api.coord([x, 0])
                            return {
                                type: 'polygon',
                                shape: {
                                    points: [
                                        [top[0], top[1]],
                                        [top[0] + THICKNESS, top[1] - SKEW],
                                        [top[0] + THICKNESS, bottom[1] - SKEW],
                                        [bottom[0], bottom[1]]
                                    ]
                                },
                                style: { fill: this.darkColor }
                            }
                        },
                        data: values.length ? [[lastIdx, lastVal]] : [],
                        encode: { x: 0, y: 1 },
                        z: 2
                    }
                ]
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.cruise-taxi-area-chart {
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
}
</style>
