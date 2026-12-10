<template>
    <div class="storage-capacity-pie">
        <div class="storage-capacity-pie__chart-wrap">
            <div ref="chart" class="storage-capacity-pie__chart" />
            <div class="storage-capacity-pie__center">
                <strong>{{ viewTotal }}<em>{{ totalUnit }}</em></strong>
                <span>{{ centerLabel }}</span>
            </div>
        </div>
        <div class="storage-capacity-pie__legend">
            <div v-for="item in viewTypes" :key="item.name" class="storage-capacity-pie__legend-item">
                <i :style="{ background: item.color }" />
                <span class="storage-capacity-pie__legend-name">{{ item.name }}</span>
                <strong class="storage-capacity-pie__legend-percent">{{ item.percent.toFixed(1) }}%</strong>
            </div>
        </div>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import industryRecords from '../../industry/records'
import { totalValue, totalUnit, centerLabel, warehouseTypes } from './data'

export default {
    name: 'StorageCapacityPie',
    mixins: [EChartMixin, industryRecords],
    data() {
        return {
            totalUnit,
            centerLabel
        }
    },
    computed: {
        viewTypes() {
            return this.shell(warehouseTypes)
        },
        viewTotal() {
            return this.industryEmpty ? '0' : totalValue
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
