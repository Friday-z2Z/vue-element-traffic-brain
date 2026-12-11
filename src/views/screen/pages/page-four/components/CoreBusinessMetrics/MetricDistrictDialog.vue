<template>
    <ScreenDialog
        :visible="visible"
        :title="title"
        :subtitle="subtitle"
        :width="1080"
        @update:visible="$emit('update:visible', $event)"
        @close="disposeChart"
    >
        <div v-if="metric" class="metric-district">
            <div class="metric-district__bar">
                <span class="metric-district__label">年份</span>
                <button
                    v-for="item in years"
                    :key="item"
                    type="button"
                    :class="['metric-district__chip', { 'is-on': year === item }]"
                    @click="year = item"
                >{{ item }}</button>
                <span class="metric-district__label">排序</span>
                <button
                    v-for="item in sorts"
                    :key="item.key"
                    type="button"
                    :class="['metric-district__chip', { 'is-on': sort === item.key }]"
                    @click="sort = item.key"
                >{{ item.label }}</button>
            </div>
            <div class="metric-district__grid">
                <div class="metric-district__card">
                    <div class="metric-district__head">
                        <strong>{{ kind === 'num' ? '各区县占比' : '各区县水平' }}</strong>
                        <span>{{ chartHint }}</span>
                    </div>
                    <div class="metric-district__chart-wrap" :class="{ 'is-bar': kind !== 'num' }">
                        <div ref="chart" class="metric-district__chart" />
                        <div v-if="kind === 'num'" class="metric-district__center">
                            <strong>{{ formatMetric(model.total, model.decimals) }}</strong>
                            <em>{{ metric.unit }}</em>
                            <span>全市合计</span>
                        </div>
                    </div>
                </div>
                <div class="metric-district__card">
                    <div class="metric-district__head">
                        <strong>区县明细</strong>
                        <span>{{ year }} 年 · {{ sortedRows.length }} 个区县</span>
                    </div>
                    <table class="metric-district__table">
                        <thead>
                            <tr>
                                <th>区县</th>
                                <th>数值（{{ metric.unit || '-' }}）</th>
                                <th>{{ kind === 'num' ? '占比' : '与全市' }}</th>
                                <th>同比</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="row in sortedRows" :key="row.name">
                                <td>{{ row.name }}</td>
                                <td>{{ formatMetric(row.value, model.decimals) }}</td>
                                <td>{{ thirdColumn(row) }}</td>
                                <td :class="yoyClass(row)">{{ yoyText(row) }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="metric-district__note">{{ note }}</div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { axisLabel, tooltip } from '@/views/screen/utils/chartOption'
import {
    buildMetricDistricts,
    formatMetric as formatMetricValue,
    metricSorts,
    metricYears,
    sortMetricRows
} from './drill'

const PIE_COLORS = ['#2E6BE6', '#17B7A8', '#DE9A2C', '#8B5CF6', '#22B8D8', '#E5534B', '#4A9BFF', '#50C068', '#F89533', '#7C5CFF']

export default {
    name: 'MetricDistrictDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        metric: { type: Object, default: null },
        statYear: { type: Number, default: 2024 },
        districtRows: { type: Array, default: null }
    },
    data() {
        return {
            year: 2024,
            sort: 'value',
            years: metricYears,
            sorts: metricSorts,
            chart: null,
            chartTimer: null
        }
    },
    computed: {
        title() {
            return this.metric ? `${this.metric.label} · 区县分布` : '区县分布'
        },
        fromApi() {
            return Array.isArray(this.districtRows)
        },
        model() {
            if (!this.metric) return { rows: [], decimals: 0, kind: 'num', yoy: null, unit: '', total: 0, cityAverage: 0, value: 0 }
            if (this.fromApi) return this.apiModel()
            return buildMetricDistricts(this.metric, this.year)
        },
        note() {
            if (this.fromApi) return '区县由企业经济指标快照按注册地汇总。缺失值保持为空，不按 0 回填。'
            return '演示数据：区县按全市口径拆分，合计与卡面一致；同比为各区县增速，仅用于排序对照。'
        },
        kind() {
            return this.model.kind
        },
        sortedRows() {
            return sortMetricRows(this.model.rows, this.sort)
        },
        subtitle() {
            if (!this.metric) return ''
            const prefix = `${this.year} 年 · `
            if (this.model.yoy == null || Number.isNaN(Number(this.model.yoy))) {
                return `${prefix}全市合计 ${this.formatMetric(this.model.total, this.model.decimals)} ${this.metric.unit || ''}`
            }
            const yoy = `${this.model.yoy >= 0 ? '+' : ''}${this.model.yoy.toFixed(1)}%`
            if (this.kind === 'num') {
                return `${prefix}全市合计 ${this.formatMetric(this.model.total, this.model.decimals)} ${this.metric.unit || ''} · 同比 ${yoy}`
            }
            const signed = `${this.model.yoy >= 0 ? '+' : ''}${this.model.yoy.toFixed(1)}${this.model.isDays ? '%' : 'pct'}`
            const unitText = this.metric.unit === '%' ? '' : (this.metric.unit ? ` ${this.metric.unit}` : '')
            return `${prefix}全市平均 ${this.formatMetric(this.model.value, this.model.decimals)}${unitText} · 同比 ${signed}`
        },
        chartHint() {
            if (this.kind === 'num') return `按数值降序 · ${this.year} 年`
            return `橙色虚线 · 全市 ${this.formatMetric(this.model.cityAverage, this.model.decimals)}${this.metric.unit || ''}`
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.year = this.statYear || 2024
                this.sort = 'value'
                this.renderChart()
            } else {
                this.disposeChart()
            }
        },
        districtRows() {
            if (this.visible) this.renderChart()
        },
        year(value) {
            if (!this.visible) return
            if (this.fromApi) this.$emit('year-change', value)
            this.renderChart()
        },
        sort() {
            if (this.visible && this.kind !== 'num') this.renderChart()
        },
        metric() {
            if (this.visible) this.renderChart()
        }
    },
    beforeDestroy() {
        this.disposeChart()
    },
    methods: {
        formatMetric(value, decimals) {
            if (value == null || value === '' || Number.isNaN(Number(value))) return '-'
            return formatMetricValue(value, decimals)
        },
        apiModel() {
            const rows = (this.districtRows || []).map(row => ({
                name: row.name,
                value: row.value == null || Number.isNaN(Number(row.value)) ? null : Number(row.value),
                yoy: row.yoy == null || Number.isNaN(Number(row.yoy)) ? null : Number(row.yoy)
            }))
            const values = rows.map(row => row.value).filter(value => value != null)
            const total = values.reduce((sum, value) => sum + value, 0)
            const kind = this.metric && this.metric.unit === '%' ? 'rate' : 'num'
            const cityAverage = values.length ? total / values.length : 0
            return {
                rows,
                decimals: kind === 'rate' ? 2 : 0,
                kind,
                yoy: this.metric && this.metric.yoy != null ? Number(this.metric.yoy) : null,
                unit: this.metric ? this.metric.unit : '',
                total,
                cityAverage,
                value: kind === 'rate' ? cityAverage : total,
                isDays: false
            }
        },
        thirdColumn(row) {
            if (row.value == null) return '-'
            if (this.kind === 'num') {
                const percent = this.model.total ? row.value / this.model.total * 100 : 0
                return `${percent.toFixed(1)}%`
            }
            const diff = row.value - this.model.cityAverage
            const suffix = this.model.isDays ? ' 天' : 'pct'
            return `${diff >= 0 ? '+' : ''}${diff.toFixed(this.model.decimals)}${suffix}`
        },
        yoyText(row) {
            if (row.yoy == null || Number.isNaN(Number(row.yoy))) return '-'
            if (this.kind === 'num' && !row.value) return '-'
            const suffix = this.model.isDays ? '%' : (this.metric.unit === '%' ? 'pct' : '%')
            return `${row.yoy >= 0 ? '+' : ''}${row.yoy.toFixed(1)}${suffix}`
        },
        yoyClass(row) {
            if (row.yoy == null || Number.isNaN(Number(row.yoy))) return ''
            if (this.kind === 'num' && !row.value) return ''
            return row.yoy >= 0 ? 'is-up' : 'is-down'
        },
        renderChart() {
            this.disposeChart()
            if (this.chartTimer) cancelAnimationFrame(this.chartTimer)
            let tries = 0
            const tick = () => {
                const el = this.$refs.chart
                if (!this.visible) return
                if ((!el || el.clientWidth <= 0 || el.clientHeight <= 0) && ++tries <= 30) {
                    this.chartTimer = requestAnimationFrame(tick)
                    return
                }
                if (!el) return
                this.chartTimer = null
                const chart = this.$Echarts.init(el, 'purple-light')
                chart.setOption(this.kind === 'num' ? this.pieOption() : this.barOption())
                if (this.$Erd) {
                    this.$Erd.listenTo(el, () => {
                        if (Math.abs(chart.getWidth() - el.clientWidth) < 1) return
                        chart.resize()
                    })
                }
                this.chart = chart
                this.chartEl = el
            }
            this.$nextTick(() => {
                this.chartTimer = requestAnimationFrame(tick)
            })
        },
        pieOption() {
            const rows = this.model.rows.slice().sort((a, b) => b.value - a.value)
            return {
                color: PIE_COLORS,
                animationDuration: 600,
                tooltip: tooltip({
                    trigger: 'item',
                    formatter: params => `${params.name}<br/>${this.formatMetric(params.value, this.model.decimals)} ${this.metric.unit || ''} · ${params.percent}%`
                }),
                series: [{
                    type: 'pie',
                    radius: ['56%', '81%'],
                    center: ['50%', '50%'],
                    label: { show: false },
                    itemStyle: { borderColor: '#fff', borderWidth: 2 },
                    data: rows.filter(item => item.value != null).map(item => ({ name: item.name, value: item.value }))
                }]
            }
        },
        barOption() {
            const rows = this.sortedRows
            return {
                animationDuration: 600,
                grid: { left: 48, right: 64, top: 8, bottom: 6, containLabel: false },
                tooltip: tooltip({
                    trigger: 'axis',
                    axisPointer: { type: 'shadow' },
                    formatter: params => {
                        const point = params[0]
                        return `${point.name}<br/>${this.formatMetric(point.value, this.model.decimals)}${this.metric.unit || ''}`
                    }
                }),
                xAxis: { type: 'value', show: false },
                yAxis: {
                    type: 'category',
                    inverse: true,
                    data: rows.map(item => item.name),
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: axisLabel({ color: '#4a5a72', fontSize: 12 })
                },
                series: [{
                    type: 'bar',
                    barWidth: 12,
                    data: rows.map(item => item.value),
                    itemStyle: { borderRadius: [0, 4, 4, 0], color: '#2E6BE6' },
                    label: {
                        show: true,
                        position: 'right',
                        fontSize: 11,
                        color: '#4a5a72',
                        formatter: params => this.formatMetric(params.value, this.model.decimals)
                    },
                    markLine: {
                        silent: true,
                        symbol: 'none',
                        data: [{
                            xAxis: this.model.cityAverage,
                            lineStyle: { color: '#F59E0B', type: 'dashed', width: 1.4 },
                            label: { show: false }
                        }]
                    }
                }]
            }
        },
        disposeChart() {
            if (this.chartTimer) cancelAnimationFrame(this.chartTimer)
            this.chartTimer = null
            if (this.chartEl && this.$Erd) this.$Erd.uninstall(this.chartEl)
            if (this.chart) this.chart.dispose()
            this.chart = null
            this.chartEl = null
        }
    }
}
</script>

<style lang="scss" scoped>
.metric-district__bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
}

.metric-district__label {
    color: #7f97bd;
    font-size: 12px;
}

.metric-district__chip {
    height: 26px;
    padding: 0 10px;
    border: 1px solid #d7e7fd;
    border-radius: 13px;
    background: #f4f8ff;
    color: #5d7598;
    font-size: 12px;
    cursor: pointer;

    &.is-on {
        border-color: #2c87ff;
        background: #2c87ff;
        color: #fff;
    }
}

.metric-district__grid {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    gap: 12px;
}

.metric-district__card {
    min-width: 0;
    padding: 10px 12px 12px;
    border: 1px solid #e3ecfb;
    border-radius: 8px;
    background: #fff;
}

.metric-district__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;

    strong {
        color: #1b2438;
        font-size: 14px;
    }

    span {
        color: #7f97bd;
        font-size: 12px;
    }
}

.metric-district__chart-wrap {
    position: relative;
    height: 280px;
}

.metric-district__chart {
    width: 100%;
    height: 100%;
}

.metric-district__center {
    position: absolute;
    left: 50%;
    top: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    transform: translate(-50%, -50%);
    pointer-events: none;

    strong {
        color: #1b2438;
        font-size: 22px;
        line-height: 1.1;
    }

    em {
        color: #7f97bd;
        font-size: 12px;
        font-style: normal;
    }

    span {
        color: #7f97bd;
        font-size: 12px;
    }
}

.metric-district__table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;

    th,
    td {
        padding: 7px 8px;
        border-bottom: 1px solid #e7f0fc;
        text-align: right;
        color: #1b2438;
    }

    th:first-child,
    td:first-child {
        text-align: left;
    }

    th {
        color: #7f97bd;
        font-weight: 600;
        background: #f7faff;
    }

    .is-up { color: #d32b20; font-weight: 700; }
    .is-down { color: #16b886; font-weight: 700; }
}

.metric-district__note {
    margin-top: 10px;
    color: #7f97bd;
    font-size: 12px;
    line-height: 1.6;
}
</style>
