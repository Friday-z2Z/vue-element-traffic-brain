<template>
    <div class="quality-chart">
        <div ref="chart" class="quality-chart__canvas" />
        <span class="quality-chart__rate">{{ report.rate == null ? '-' : `${report.rate}%` }}</span>
    </div>
</template>

<script>
import * as echarts from 'echarts/lib/echarts'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'

// 右侧伪3D 厚度：横向厚度、顶部斜切高度（像素）
const THICKNESS = 12
const SKEW = 9

// 数据点符号：复刻「重点项目推进总览」进度条端点滑块——立体球
// （右上高光→主题色 + 同色柔和光晕），与总览进度条滑块视觉一致
const THUMB = (() => {
    const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">',
        '<defs>',
        '<radialGradient id="t" cx="68%" cy="28%" r="75%">',
        '<stop offset="0%" stop-color="rgba(255,255,255,0.95)"/>',
        '<stop offset="30%" stop-color="#7ce7c8"/>',
        '<stop offset="72%" stop-color="#22c4a3"/>',
        '</radialGradient>',
        '</defs>',
        '<circle cx="11" cy="11" r="9" fill="#22c4a3" opacity="0.35"/>',
        '<circle cx="11" cy="11" r="6" fill="url(#t)"/>',
        '</svg>'
    ].join('')
    return `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
})()

export default {
    name: 'QualityChart',
    mixins: [EChartMixin],
    props: {
        report: {
            type: Object,
            required: true
        }
    },
    watch: {
        report: {
            deep: true,
            handler: 'render'
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.render(), undefined, el => echarts.init(el))
    },
    methods: {
        render() {
            if (this.chart) {
                this.chart.setOption(this.buildOption(), true)
            }
        },
        buildOption() {
            const { months, values } = this.report
            const lastIdx = months.length - 1
            const lastVal = values[lastIdx]
            const maxY = Math.max(...values, 0)
            const step = Math.max(1, Math.ceil(maxY / 4))
            const yAxisMax = step * 4

            return {
                animationDuration: 700,
                grid: grid({ left: 2, right: 18, top: 28, bottom: 2 }),
                tooltip: tooltip(),
                xAxis: categoryAxis(months, {
                    boundaryGap: false,
                    axisLine: { lineStyle: { color: 'rgba(18, 191, 164, 0.42)' }},
                    // 隔月显示，与设计稿的 1/3/5/7/9 月一致
                    axisLabel: { color: '#4a5b7d', fontSize: 11, interval: 1 }
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: yAxisMax,
                    interval: step,
                    axisLabel: { color: '#4a5b7d', fontSize: 11 }
                }),
                series: [
                    {
                        name: '试验检测',
                        type: 'line',
                        smooth: true,
                        symbol: THUMB,
                        symbolSize: 12,
                        data: values,
                        label: valueLabel({ color: '#16a085' }),
                        lineStyle: { color: '#22c4a3', width: 3 },
                        itemStyle: { color: '#22c4a3' },
                        areaStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: 'rgba(34, 196, 163, 0.55)' },
                                { offset: 1, color: 'rgba(34, 196, 163, 0.04)' }
                            ])
                        },
                        z: 3
                    },
                    {
                        // 右侧厚度：在最后一点右侧向下补一个深绿平行四边形，形成立体厚度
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
                                style: { fill: '#0f9e83' }
                            }
                        },
                        data: months.length ? [[lastIdx, lastVal]] : [],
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
.quality-chart {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;

    &__canvas {
        width: 100%;
        height: 100%;
    }

    // 右上角达标率标签
    &__rate {
        position: absolute;
        top: 0;
        right: 4px;
        padding: 1px 7px;
        font-size: 12px;
        font-weight: 600;
        color: #16a085;
        background: #fff;
        border-radius: 4px;
        box-shadow: 0 1px 4px rgba(20, 80, 120, 0.18);
        pointer-events: none;
    }
}
</style>
