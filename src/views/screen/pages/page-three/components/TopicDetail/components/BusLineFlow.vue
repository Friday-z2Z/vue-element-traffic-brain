<template>
    <ScreenModule title="线路客流" gap="8px">
        <template #extra>
            <el-select
                v-model="dimension"
                size="mini"
                class="bus-line-flow__select"
                popper-class="screen-select-dropdown"
            >
                <el-option label="按时间" value="time" />
                <el-option label="按班次" value="shift" />
            </el-select>
        </template>
        <div ref="chart" class="bus-line-flow__chart" />
    </ScreenModule>
</template>

<script>
import * as echarts from 'echarts/core'
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const TIMES = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']

// 线路客流（演示数据，待接口接入后替换）
const FLOW_DATA = {
    time: [300, 270, 330, 300, 340, 400, 380, 350, 340],
    shift: [280, 300, 320, 360, 340, 420, 390, 360, 350]
}

const LINE_COLOR = '#2D7CFF'
const FILL_COLOR = 'rgba(45, 124, 255, 0.32)'
const THICKNESS = 10

// 数据点符号：参考互联网租赁自行车·骑行里程折线图，立体球（右上高光 + 同色柔和光晕）
const buildThumb = color => {
    const svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">',
        '<defs>',
        '<radialGradient id="t" cx="68%" cy="28%" r="75%">',
        '<stop offset="0%" stop-color="rgba(255,255,255,0.95)"/>',
        `<stop offset="30%" stop-color="${color}"/>`,
        `<stop offset="72%" stop-color="${color}"/>`,
        '</radialGradient>',
        '</defs>',
        `<circle cx="11" cy="11" r="9" fill="${color}" opacity="0.35"/>`,
        '<circle cx="11" cy="11" r="6" fill="url(#t)"/>',
        '</svg>'
    ].join('')
    return `image://data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

// 末点立体厚度：custom 系列补一个平行四边形
function buildTailSeries(data) {
    return {
        name: '末点',
        type: 'custom',
        data: [[TIMES.length - 1, data[data.length - 1]]],
        renderItem(params, api) {
            const top = api.coord([api.value(0), api.value(1)])
            const bottom = api.coord([api.value(0), 0])
            const points = [
                [top[0] - 8, top[1]],
                [top[0] + THICKNESS - 8, top[1] - THICKNESS],
                [top[0] + THICKNESS - 8, bottom[1] - THICKNESS],
                [top[0] - 8, bottom[1]]
            ]
            return { type: 'polygon', shape: { points }, style: { fill: '#3b82f6' }, silent: true }
        },
        z: 2
    }
}

export function buildLineFlowOption(dimension = 'time', data = FLOW_DATA[dimension] || FLOW_DATA.time, name = '线路客流', unit = '人次') {
    return {
        animationDuration: 600,
        grid: grid({ left: 0, right: 4, top: 12, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            axisPointer: { type: 'line' },
            formatter: params => params
                .filter(item => item.seriesName === name)
                .map(item => `${item.marker}${name}：${item.value}${unit}`)
                .join('<br/>')
        }),
        xAxis: categoryAxis(TIMES, { axisLabel: axisLabel({ interval: 0 }) }),
        yAxis: valueAxis({
            min: 0,
            max: 480,
            interval: 120,
            axisLabel: axisLabel({ formatter: value => value.toLocaleString('en-US') }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series: [
            {
                name,
                type: 'line',
                smooth: true,
                symbol: buildThumb(LINE_COLOR),
                symbolSize: 12,
                showSymbol: true,
                data,
                lineStyle: { color: LINE_COLOR, width: 2.5 },
                itemStyle: { color: LINE_COLOR },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: FILL_COLOR },
                        { offset: 1, color: 'rgba(255,255,255,0.02)' }
                    ])
                },
                z: 3
            },
            buildTailSeries(data)
        ]
    }
}

export default {
    name: 'BusLineFlow',
    components: { ScreenModule },
    mixins: [EChartMixin],
    data() {
        return { dimension: 'time' }
    },
    watch: {
        dimension() {
            this.render()
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (this.chart) {
                this.chart.setOption(buildLineFlowOption(this.dimension), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-line-flow__select {
    width: 88px;
}

.bus-line-flow__chart {
    flex: 1 1 auto;
    min-height: 0;
}
</style>
