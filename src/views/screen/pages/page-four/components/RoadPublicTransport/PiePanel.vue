<template>
    <div class="road-public-pie">
        <div class="road-public-pie__chart-wrap">
            <div ref="chart" class="road-public-pie__chart" />
            <div class="road-public-pie__center">
                <strong>{{ viewTotal }}</strong>
                <span>企业数/家</span>
            </div>
        </div>
        <div class="road-public-pie__legend">
            <div v-for="item in types" :key="item.name" class="road-public-pie__legend-item">
                <i :style="{ background: item.color }" />
                <span class="road-public-pie__legend-name">{{ item.name }}</span>
                <strong class="road-public-pie__legend-percent">{{ item.percent.toFixed(1) }}%</strong>
            </div>
        </div>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import industryRecords from '../../industry/records'
import { transportTypes } from './data'

export default {
    name: 'RoadPublicPie',
    mixins: [EChartMixin, industryRecords],
    computed: {
        viewTypes() {
            return this.shell(transportTypes)
        },
        viewTotal() {
            return this.industryEmpty ? '0' : '4,231'
        }
    },
    watch: {
        records() {
            this.renderChart()
        }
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
                    formatter: params => `${params.marker}${params.name}：${Number(params.percent).toFixed(1)}%`
                },
                series: [{
                    type: 'pie',
                    radius: ['56%', '86%'],
                    center: ['50%', '50%'],
                    avoidLabelOverlap: false,
                    label: { show: false },
                    labelLine: { show: false },
                    itemStyle: {
                        borderWidth: 0,
                        shadowBlur: 12,
                        shadowColor: 'rgba(37,83,158,0.18)',
                        shadowOffsetY: 4
                    },
                    data: this.viewTypes.map(item => ({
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
