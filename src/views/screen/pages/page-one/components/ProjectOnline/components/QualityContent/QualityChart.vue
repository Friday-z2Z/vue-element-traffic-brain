<template>
    <div class="quality-chart">
        <div ref="chart" class="quality-chart__canvas" />
        <span class="quality-chart__rate">{{ report.rate }}%</span>
    </div>
</template>

<script>
import * as echarts from 'echarts/lib/echarts'
import { report } from './quality'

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
    data() {
        return {
            report,
            chart: null
        }
    },
    mounted() {
        this.chart = echarts.init(this.$refs.chart)
        this.render()
        // 容器尺寸变化时重绘
        this.$Erd.listenTo(this.$refs.chart, this.resize)
    },
    beforeDestroy() {
        this.$Erd.uninstall(this.$refs.chart)
        if (this.chart) {
            this.chart.dispose()
            this.chart = null
        }
    },
    methods: {
        render() {
            if (this.chart) {
                this.chart.setOption(this.buildOption(), true)
            }
        },
        resize() {
            if (this.chart) {
                this.chart.resize()
            }
        },
        buildOption() {
            const { months, values } = report
            const lastIdx = months.length - 1
            const lastVal = values[lastIdx]

            return {
                animationDuration: 700,
                grid: { left: 2, right: 18, top: 28, bottom: 2, containLabel: true },
                tooltip: {
                    trigger: 'axis',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderColor: '#b9d3f5',
                    textStyle: { color: '#424f6a', fontSize: 12 }
                },
                xAxis: {
                    type: 'category',
                    data: months,
                    boundaryGap: false,
                    axisLine: { lineStyle: { color: 'rgba(18, 191, 164, 0.42)' }},
                    axisTick: { show: false },
                    // 隔月显示，与设计稿的 1/3/5/7/9 月一致
                    axisLabel: { color: '#4a5b7d', fontSize: 11, interval: 1 }
                },
                yAxis: {
                    type: 'value',
                    min: 0,
                    max: 240,
                    interval: 80,
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: { color: '#4a5b7d', fontSize: 11 },
                    splitLine: { lineStyle: { color: 'rgba(150, 183, 232, 0.28)', type: 'dashed' }}
                },
                series: [
                    {
                        name: '试验检测',
                        type: 'line',
                        smooth: true,
                        symbol: THUMB,
                        symbolSize: 12,
                        data: values,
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
                        data: [[lastIdx, lastVal]],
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
