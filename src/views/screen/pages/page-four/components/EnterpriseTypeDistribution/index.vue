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
                <div
                    v-for="item in leftTypes"
                    :key="item.name"
                    class="enterprise-type-distribution__item"
                    @click="openFirm(item.name)"
                >
                    <i class="enterprise-type-distribution__dot" :style="{ background: item.color }" />
                    <span class="enterprise-type-distribution__name">{{ item.name }}</span>
                    <strong class="enterprise-type-distribution__value">{{ item.value }}家</strong>
                    <span class="enterprise-type-distribution__percent">{{ percentText(item) }}</span>
                </div>
            </div>
            <div class="enterprise-type-distribution__legend-column">
                <div
                    v-for="item in rightTypes"
                    :key="item.name"
                    class="enterprise-type-distribution__item"
                    @click="openFirm(item.name)"
                >
                    <i class="enterprise-type-distribution__dot" :style="{ background: item.color }" />
                    <span class="enterprise-type-distribution__name">{{ item.name }}</span>
                    <strong class="enterprise-type-distribution__value">{{ item.value }}家</strong>
                    <span class="enterprise-type-distribution__percent">{{ percentText(item) }}</span>
                </div>
            </div>
        </div>
        <ScreenDialog
            :visible.sync="firmVisible"
            title="企业分布"
            :subtitle="firmSubtitle"
            :width="860"
        >
            <div class="firm-dialog__chips">
                <button
                    type="button"
                    :class="['firm-dialog__chip', { 'is-on': !activeIndustry }]"
                    @click="activeIndustry = ''"
                >全部行业</button>
                <button
                    v-for="item in types"
                    :key="item.name"
                    type="button"
                    :class="['firm-dialog__chip', { 'is-on': activeIndustry === item.name }]"
                    @click="activeIndustry = item.name"
                >{{ item.name }}</button>
            </div>
            <table class="firm-dialog__table">
                <thead>
                    <tr>
                        <th v-for="head in firmHeaders" :key="head">{{ head }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(row, index) in firmRows" :key="index">
                        <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
                    </tr>
                </tbody>
            </table>
            <div class="firm-dialog__note">演示数据。点击行业标签可切换企业清单，企业数与环图一致。</div>
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { enterpriseTypeTotal, enterpriseTypes } from './data'
import { firms, industryFinance } from './firms'

export default {
    name: 'EnterpriseTypeDistribution',
    components: { ScreenDialog },
    mixins: [EChartMixin],
    props: {
        totalText: { type: String, default: '' },
        items: { type: Array, default: null }
    },
    data() {
        return {
            firmVisible: false,
            activeIndustry: ''
        }
    },
    computed: {
        total() {
            return this.totalText || enterpriseTypeTotal
        },
        types() {
            return this.items && this.items.length ? this.items : enterpriseTypes
        },
        leftTypes() {
            return this.types.slice(0, 5)
        },
        rightTypes() {
            return this.types.slice(5)
        },
        firmHeaders() {
            return this.activeIndustry
                ? ['企业', '区县', '营收（万元）', '从业人员', '利润率']
                : ['行业', '企业数', '营收（万元）', '利润率', '企业数占比']
        },
        firmRows() {
            if (this.activeIndustry) return firms[this.activeIndustry] || []
            return this.types.map(item => {
                const finance = industryFinance[item.name] || { revenue: '—', margin: '—' }
                return [item.name, `${item.value} 家`, finance.revenue, finance.margin, this.percentText(item)]
            })
        },
        firmSubtitle() {
            if (!this.activeIndustry) return `合计 ${this.total} 家`
            const current = this.types.find(item => item.name === this.activeIndustry)
            const finance = industryFinance[this.activeIndustry]
            return current
                ? `${current.value} 家 · 营收 ${finance ? finance.revenue : '—'} 万元`
                : ''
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
            })).filter(item => !Number.isNaN(item.value))
            const sum = slices.reduce((total, item) => total + item.value, 0)
            if (slices.length && sum) return slices
            return [{
                value: 1,
                name: '',
                itemStyle: { color: '#e6eef8' },
                tooltip: { show: false }
            }]
        },
        openFirm(name) {
            this.activeIndustry = name || ''
            this.firmVisible = true
        },
        renderChart() {
            if (!this.chart) return
            this.chart.setOption(this.getOption(), true)
            this.chart.off('click')
            this.chart.on('click', params => {
                if (params && params.name) this.openFirm(params.name)
            })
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
