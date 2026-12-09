<template>
    <div class="postal-business-pie">
        <div class="postal-business-pie__chart-wrap">
            <div ref="chart" class="postal-business-pie__chart" />
            <div class="postal-business-pie__center">
                <strong>{{ total }}<em>{{ unit }}</em></strong>
                <span>{{ centerLabel }}</span>
            </div>
        </div>
        <div class="postal-business-pie__legend">
            <div v-for="item in items" :key="item.name" class="postal-business-pie__legend-item">
                <i :style="{ background: item.color }" />
                <span class="postal-business-pie__legend-name">{{ item.name }}</span>
                <strong class="postal-business-pie__legend-percent">{{ item.percent }}%</strong>
            </div>
        </div>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'

export default {
    name: 'PostalBusinessPie',
    mixins: [EChartMixin],
    props: {
        items: {
            type: Array,
            default: () => []
        },
        total: {
            type: String,
            default: ''
        },
        unit: {
            type: String,
            default: ''
        },
        centerLabel: {
            type: String,
            default: ''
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
                    formatter: params => `${params.marker}${params.name}：${Number(params.percent).toFixed(0)}%`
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
                    data: this.items.map(item => ({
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
