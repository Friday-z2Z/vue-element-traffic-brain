<template>
    <div class="personnel-cylinder-bar">
        <div class="personnel-cylinder-bar__legend">
            <div v-for="item in series" :key="item.name" class="personnel-cylinder-bar__legend-item">
                <i :style="{ background: item.color }" />
                <span>{{ item.name }}</span>
            </div>
        </div>
        <div ref="chart" class="personnel-cylinder-bar__chart" />
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, axisLine, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

const BAR_WIDTH = 16
const OFFSETS = [-BAR_WIDTH / 2 - 2, BAR_WIDTH / 2 + 2]

export default {
    name: 'PersonnelCylinderBar',
    mixins: [EChartMixin],
    props: {
        names: {
            type: Array,
            default: () => []
        },
        series: {
            type: Array,
            default: () => []
        }
    },
    watch: {
        names() {
            this.renderChart(true)
        },
        series() {
            this.renderChart(true)
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart(replay = false) {
            if (!this.chart) return
            if (replay) this.chart.clear()
            this.chart.setOption(this.getOption(), true)
        },
        getOption() {
            return {
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const item = params.find(point => point.value && point.value[4] === 1)
                        if (!item) return ''
                        return `${item.axisValue}<br />${item.marker}${item.value[2]}`
                    }
                }),
                grid: grid({ left: 0, right: 0, top: 8, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(this.names, {
                    axisLine: axisLine(),
                    axisLabel: axisLabel({ fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 800,
                    interval: 200,
                    axisLabel: axisLabel({ fontSize: 12 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: this.series.map((item, index) => bar3DSeries({
                    name: item.name,
                    data: item.data,
                    color: item.color,
                    palette: item.palette,
                    barWidth: BAR_WIDTH,
                    offset: OFFSETS[index],
                    legendColor: item.color
                }))
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
