<template>
    <div class="water-port-pie">
        <div class="water-port-pie__chart-wrap">
            <div ref="chart" class="water-port-pie__chart" />
            <div class="water-port-pie__center">
                <strong>3,724万</strong>
                <span>全年箱量</span>
            </div>
        </div>
        <div class="water-port-pie__legend">
            <div v-for="item in types" :key="item.name" class="water-port-pie__legend-item">
                <i :style="{ background: item.color }" />
                <span class="water-port-pie__legend-name">{{ item.name }}</span>
                <strong class="water-port-pie__legend-percent">{{ item.percent }}%</strong>
            </div>
        </div>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { portTypes } from './data'

export default {
    name: 'WaterPortPie',
    mixins: [EChartMixin],
    data() {
        return { types: portTypes }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption({
                animationDuration: 600,
                tooltip: {
                    trigger: 'item',
                    backgroundColor: 'rgba(255,255,255,0.96)',
                    borderColor: '#bcdaff',
                    borderWidth: 1,
                    textStyle: { color: '#243352', fontSize: 12 },
                    formatter: params => `${params.marker}${params.name}：${params.value}%`
                },
                series: [{
                    type: 'pie',
                    radius: ['56%', '86%'],
                    center: ['50%', '50%'],
                    avoidLabelOverlap: false,
                    label: { show: false },
                    labelLine: { show: false },
                    itemStyle: { borderWidth: 0, shadowBlur: 12, shadowColor: 'rgba(37,83,158,0.18)', shadowOffsetY: 4 },
                    data: this.types.map(item => ({
                        name: item.name,
                        value: item.percent,
                        itemStyle: { color: item.color }
                    }))
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './pie.scss';
</style>
