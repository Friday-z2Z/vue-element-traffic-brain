<template>
    <ScreenModule title="站点客流" gap="8px">
        <template #extra>
            <el-select
                v-model="dimension"
                size="mini"
                class="bus-station-flow__select"
                popper-class="screen-select-dropdown"
            >
                <el-option label="按时间" value="time" />
                <el-option label="按班次" value="shift" />
            </el-select>
        </template>
        <div ref="chart" class="bus-station-flow__chart" />
    </ScreenModule>
</template>

<script>
import * as echarts from 'echarts/core'
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'

const TIMES = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']

// 站点分时段客流（演示数据，待接口接入后替换）
const boarding = [300, 270, 320, 340, 310, 400, 380, 350, 340]
const alighting = [260, 300, 280, 310, 350, 320, 360, 330, 310]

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
function buildTailSeries(data, color) {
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
            return { type: 'polygon', shape: { points }, style: { fill: color }, silent: true }
        },
        z: 2
    }
}

const lineSeries = (name, data, color, fill) => ({
    name,
    type: 'line',
    smooth: true,
    symbol: buildThumb(color),
    symbolSize: 12,
    showSymbol: true,
    data,
    lineStyle: { color, width: 2.5 },
    itemStyle: { color },
    areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: fill },
            { offset: 1, color: 'rgba(255,255,255,0.02)' }
        ])
    },
    z: 3
})

const SERIES = {
    boarding: { name: '上车客流', data: boarding, color: '#2D7CFF', fill: 'rgba(45,124,255,0.32)' },
    alighting: { name: '下车客流', data: alighting, color: '#8DB8F5', fill: 'rgba(141,184,245,0.2)' }
}

export function buildStationFlowOption() {
    const keys = ['boarding', 'alighting']
    const series = keys.map(key => {
        const item = SERIES[key]
        return lineSeries(item.name, item.data, item.color, item.fill)
    })
    const tailColor = SERIES[keys[keys.length - 1]].color
    return {
        animationDuration: 600,
        legend: {
            right: 0,
            top: 0,
            itemWidth: 14,
            itemHeight: 8,
            itemGap: 12,
            textStyle: { fontSize: 11 },
            data: keys.map(key => SERIES[key].name)
        },
        grid: grid({ left: 0, right: 4, top: 32, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            axisPointer: { type: 'line' },
            formatter: params => params
                .filter(item => ['上车客流', '下车客流'].includes(item.seriesName))
                .map(item => `${item.marker}${item.seriesName}：${item.value}人次`)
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
        series: [...series, buildTailSeries(SERIES[keys[keys.length - 1]].data, tailColor)]
    }
}

export default {
    name: 'BusStationFlow',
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
                this.chart.setOption(buildStationFlowOption(), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-station-flow__select {
    width: 88px;
}

.bus-station-flow__chart {
    flex: 1 1 auto;
    // 200px 固定高模块内自适应剩余空间，不设最小高度避免撑破模块
    min-height: 0;
}
</style>
