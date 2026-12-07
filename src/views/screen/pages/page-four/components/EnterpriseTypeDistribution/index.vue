<template>
    <div class="enterprise-type-distribution">
        <div class="enterprise-type-distribution__chart">
            <div ref="chart" class="enterprise-type-distribution__chart-canvas" />
            <div class="enterprise-type-distribution__center">
                <strong>{{ total }}</strong>
                <span>企业数/家</span>
            </div>
        </div>

        <div class="enterprise-type-distribution__legend">
            <div class="enterprise-type-distribution__legend-column">
                <div v-for="item in leftTypes" :key="item.name" class="enterprise-type-distribution__item">
                    <i class="enterprise-type-distribution__dot" :style="{ background: item.color }" />
                    <span class="enterprise-type-distribution__name">{{ item.name }}</span>
                    <strong class="enterprise-type-distribution__value">{{ item.value }}家</strong>
                    <span class="enterprise-type-distribution__percent">{{ item.percent.toFixed(1) }}%</span>
                </div>
            </div>
            <div class="enterprise-type-distribution__legend-column">
                <div v-for="item in rightTypes" :key="item.name" class="enterprise-type-distribution__item">
                    <i class="enterprise-type-distribution__dot" :style="{ background: item.color }" />
                    <span class="enterprise-type-distribution__name">{{ item.name }}</span>
                    <strong class="enterprise-type-distribution__value">{{ item.value }}家</strong>
                    <span class="enterprise-type-distribution__percent">{{ item.percent.toFixed(1) }}%</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { enterpriseTypeTotal, enterpriseTypes } from './data'

export default {
    name: 'EnterpriseTypeDistribution',
    mixins: [EChartMixin],
    data() {
        return {
            total: enterpriseTypeTotal,
            types: enterpriseTypes
        }
    },
    computed: {
        leftTypes() {
            return this.types.slice(0, 5)
        },
        rightTypes() {
            return this.types.slice(5)
        }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption(this.getOption(), true)
        },
        getOption() {
            return {
                animationDuration: 600,
                tooltip: {
                    trigger: 'item',
                    backgroundColor: 'rgba(255,255,255,0.96)',
                    borderColor: '#bcdaff',
                    borderWidth: 1,
                    padding: [8, 10],
                    extraCssText: 'box-shadow:0 4px 10px rgba(37,83,158,0.18);border-radius:6px;',
                    textStyle: {
                        color: '#243352',
                        fontSize: 12
                    },
                    formatter: params => `${params.marker}${params.name}<br/>${Number(params.value).toLocaleString()}家 · ${Number(params.percent).toFixed(1)}%`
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
                        shadowColor: 'rgba(37, 83, 158, 0.18)',
                        shadowOffsetX: 0,
                        shadowOffsetY: 4
                    },
                    data: this.types.map(item => ({
                        name: item.name,
                        value: Number(item.value.replace(/,/g, '')),
                        itemStyle: { color: item.color }
                    }))
                }]
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
