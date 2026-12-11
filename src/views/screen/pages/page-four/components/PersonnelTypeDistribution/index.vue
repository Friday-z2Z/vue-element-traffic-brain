<template>
    <div class="personnel-type-distribution">
        <div class="personnel-type-distribution__chart">
            <div ref="chart" class="personnel-type-distribution__chart-canvas" />
            <div class="personnel-type-distribution__center">
                <strong>{{ total }}</strong>
                <span>人员/万人</span>
            </div>
        </div>

        <div class="personnel-type-distribution__legend">
            <div class="personnel-type-distribution__legend-column">
                <div v-for="item in leftTypes" :key="item.name" class="personnel-type-distribution__item">
                    <i class="personnel-type-distribution__dot" :style="{ background: item.color }" />
                    <span class="personnel-type-distribution__name">{{ item.name }}</span>
                    <strong class="personnel-type-distribution__value">{{ item.value }}万人</strong>
                    <span class="personnel-type-distribution__percent">{{ percentText(item) }}</span>
                </div>
            </div>
            <div class="personnel-type-distribution__legend-column">
                <div v-for="item in rightTypes" :key="item.name" class="personnel-type-distribution__item">
                    <i class="personnel-type-distribution__dot" :style="{ background: item.color }" />
                    <span class="personnel-type-distribution__name">{{ item.name }}</span>
                    <strong class="personnel-type-distribution__value">{{ item.value }}万人</strong>
                    <span class="personnel-type-distribution__percent">{{ percentText(item) }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { personnelTypeTotal, personnelTypes } from './data'

export default {
    name: 'PersonnelTypeDistribution',
    mixins: [EChartMixin],
    props: {
        totalText: { type: String, default: '' },
        items: { type: Array, default: null }
    },
    computed: {
        total() {
            return this.totalText || personnelTypeTotal
        },
        types() {
            return this.items && this.items.length ? this.items : personnelTypes
        },
        leftTypes() {
            return this.types.slice(0, 5)
        },
        rightTypes() {
            return this.types.slice(5)
        }
    },
    watch: {
        items() {
            this.renderChart()
        }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        percentText(item) {
            if (item.percent == null || item.percent === '') return '—'
            const num = Number(item.percent)
            if (Number.isNaN(num)) return '—'
            return `${num.toFixed(1)}%`
        },
        pieSlices() {
            const slices = this.types.map(item => ({
                name: item.name,
                value: Number(String(item.value).replace(/,/g, '')),
                itemStyle: { color: item.color }
            })).filter(item => !Number.isNaN(item.value) && item.value > 0)
            const sum = slices.reduce((total, item) => total + item.value, 0)
            if (slices.length && sum) return slices
            return [{
                value: 1,
                name: '',
                itemStyle: { color: '#e6eef8' },
                tooltip: { show: false }
            }]
        },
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
                    formatter: params => `${params.marker}${params.name}<br/>${Number(params.value).toFixed(2)}万人 · ${Number(params.percent).toFixed(1)}%`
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
                    data: this.pieSlices()
                }]
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
