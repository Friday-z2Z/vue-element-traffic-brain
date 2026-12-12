<template>
    <ScreenPanel fill class="cargo-analysis" title="货运分析" :body-padding="14">
        <!-- 遮罩只盖内容区，面板标题保持可见 -->
        <div v-loading="loading" class="cargo-analysis__loading logistics-hotspot" role="button" tabindex="0" aria-label="查看货运分析详情" @click="$emit('drill', { kind: 'cargo' })" @keydown.enter.prevent="$emit('drill', { kind: 'cargo' })" @keydown.space.prevent="$emit('drill', { kind: 'cargo' })">
            <div class="cargo-analysis__stats">
                <div v-for="(item, index) in stats" :key="item.key" class="cargo-analysis__stat">
                    <span :class="['cargo-analysis__icon', { 'is-alt': index === 1 }]">
                        <img :src="item.icon" :alt="item.label">
                    </span>
                    <div class="cargo-analysis__info">
                        <span class="cargo-analysis__label">{{ item.label }}</span>
                        <div class="cargo-analysis__value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
            </div>

            <div class="cargo-analysis__chart-title">
                <span>{{ chartTitle }}</span>
            </div>
            <div v-if="seriesConfig.length" ref="chart" class="cargo-analysis__chart" />
            <Empty v-else auto />
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip } from '@/views/screen/utils/chartOption'
import { cargoStats, cargoChartTitle, buildCargoChart, buildCargoAxisMax } from './data'
import { getCargoFlowsOverview } from '@/api/screen/freight'
import { formatNumberOrDash, formatRateOrDash, getBusinessYear, pickData } from '../../../../utils'

export default {
    name: 'CargoAnalysisPanel',
    components: { ScreenPanel, Empty },
    mixins: [EChartMixin],
    data() {
        return {
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            // 数据加载中：面板遮罩盖在骨架之上，请求结束后按数据情况展示图表或空状态
            loading: true,
            stats: cargoStats,
            chartTitle: cargoChartTitle,
            directions: [],
            seriesConfig: []
        }
    },
    mounted() {
        this.fetchData()
    },
    methods: {
        showEmpty() {
            this.stats = cargoStats.map(item => ({ ...item }))
            this.directions = []
            this.seriesConfig = []
            this.destroyChart()
        },
        // 空状态切换会重建图表容器（v-if），容器存在时确保 ECharts 已初始化
        ensureChart() {
            if (this.chart) {
                this.renderChart()
            } else {
                this.$nextTick(() => this.initChartScheduled(this.$refs.chart, () => this.renderChart()))
            }
        },
        fetchData() {
            this.loading = true
            getCargoFlowsOverview({ year: this.year })
                .then(res => {
                    const data = pickData(res)
                    if (!data) {
                        // 失败 / NO_DATA：与空状态同语义
                        this.showEmpty()
                        return
                    }
                    this.stats = [
                        { key: 'traffic', label: '对外日均交通量', value: formatNumberOrDash(data.dailyTrips), unit: '辆', icon: cargoStats[0].icon },
                        { key: 'flow', label: '集卡省内流向占比', value: formatRateOrDash(data.containerInProvinceShare), unit: '%', icon: cargoStats[1].icon }
                    ]
                    const built = buildCargoChart(data.directions || [])
                    this.directions = built.directions
                    this.seriesConfig = built.seriesConfig
                    if (!built.seriesConfig.length) {
                        // 指标有值但方向数据为空：统计卡保留真实值，仅图表展示空状态
                        this.destroyChart()
                        return
                    }
                    this.ensureChart()
                })
                .catch(err => {
                    console.warn('[物畅其流] 货运流量总览接口请求失败', err)
                    this.showEmpty()
                })
                .finally(() => {
                    this.loading = false
                })
        },
        renderChart() {
            if (!this.chart) return
            // 横轴上限按数据自适应，6 等分刻度
            const axisMax = buildCargoAxisMax(this.seriesConfig)
            const axisStep = Math.ceil(axisMax / 6000) * 1000

            const series = this.seriesConfig.map(item => ({
                name: item.name,
                type: 'bar',
                barWidth: 12,
                barGap: '8%',
                barCategoryGap: '30%',
                data: item.data.map(point => ({
                    value: point.value,
                    itemStyle: {
                        color: point.color,
                        borderRadius: [0, 2, 2, 0]
                    },
                    label: {
                        show: true,
                        position: 'right',
                        fontSize: 12,
                        color: '#424f6a',
                        formatter: '{c}'
                    }
                }))
            }))

            this.chart.setOption({
                tooltip: tooltip({
                    formatter: params => {
                        const rows = params.map(item => `${item.marker}${item.seriesName}：${item.value.toLocaleString()}`)
                        return `${params[0].name}<br />${rows.join('<br />')}`
                    }
                }),
                grid: grid({ left: 0, right: 40, top: 6, bottom: 0 }),
                xAxis: {
                    type: 'value',
                    min: 0,
                    max: axisMax,
                    interval: axisStep,
                    axisLine: { lineStyle: { color: '#a9c6ee' }},
                    axisTick: { show: false },
                    axisLabel: {
                        color: '#4a5b7d',
                        fontSize: 12,
                        formatter: value => value.toLocaleString()
                    },
                    splitLine: {
                        show: true,
                        lineStyle: { color: 'rgba(150, 183, 232, 0.4)', type: 'dashed' }
                    }
                },
                yAxis: categoryAxis(this.directions, {
                    inverse: true,
                    axisLine: { show: false },
                    axisLabel: { color: '#243c60', fontSize: 13 },
                    splitLine: {
                        show: true,
                        lineStyle: { color: 'rgba(150, 183, 232, 0.4)', type: 'dashed' }
                    }
                }),
                series
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
