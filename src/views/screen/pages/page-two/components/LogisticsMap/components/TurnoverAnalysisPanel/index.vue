<template>
    <ScreenPanel fill class="turnover-analysis" title="周转量分析" :body-padding="14">

        <!-- 遮罩只盖内容区，面板标题与副标题保持可见 -->
        <div v-loading="loading" class="turnover-analysis__loading logistics-hotspot" role="button" tabindex="0" aria-label="查看周转量分析详情" @click="$emit('drill', { kind: 'turnover' })" @keydown.enter.prevent="$emit('drill', { kind: 'turnover' })" @keydown.space.prevent="$emit('drill', { kind: 'turnover' })">
            <div class="turnover-analysis__stats">
                <div v-for="(item, index) in stats" :key="item.key" class="turnover-analysis__stat">
                    <span :class="['turnover-analysis__icon', { 'is-alt': index === 1 }]">
                        <img :src="item.icon" :alt="item.label">
                    </span>
                    <div class="turnover-analysis__info">
                        <span class="turnover-analysis__label">{{ item.label }}</span>
                        <div class="turnover-analysis__value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="seriesConfig.length" ref="chart" class="turnover-analysis__chart" />
            <Empty v-else auto />
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { turnoverStats, buildTurnoverSeries, buildTurnoverAxisMax } from './data'
import { getFreightTurnovers } from '@/api/screen/freight'
import { formatRateOrDash, formatScaledOrDash, getBusinessYear, pickData } from '../../../../utils'

export default {
    name: 'TurnoverAnalysisPanel',
    components: { ScreenPanel, Empty },
    mixins: [EChartMixin],
    data() {
        return {
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            // 数据加载中：面板遮罩盖在骨架之上，请求结束后按数据情况展示图表或空状态
            loading: true,
            stats: turnoverStats,
            years: [],
            seriesConfig: []
        }
    },
    mounted() {
        this.fetchData()
    },
    methods: {
        showEmpty() {
            this.stats = turnoverStats.map(item => ({ ...item }))
            this.years = []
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
            getFreightTurnovers({ year: this.year })
                .then(res => {
                    const data = pickData(res)
                    if (!data) {
                        // 失败 / NO_DATA：与空状态同语义
                        this.showEmpty()
                        return
                    }
                    this.stats = [
                        // 接口 total 为基础单位"吨公里"，卡片口径"亿吨公里"，÷1e8
                        { key: 'total', label: '年周转总量', value: formatScaledOrDash(data.total, 1e8), unit: '亿吨公里', icon: turnoverStats[0].icon },
                        { key: 'water', label: '水路占比', value: formatRateOrDash(data.waterShare), unit: '%', icon: turnoverStats[1].icon }
                    ]
                    const built = buildTurnoverSeries(data.series || {})
                    this.years = built.years
                    this.seriesConfig = built.seriesConfig
                    if (!built.seriesConfig.length) {
                        // 指标有值但系列为空：统计卡保留真实值，仅图表展示空状态
                        this.destroyChart()
                        return
                    }
                    this.ensureChart()
                })
                .catch(err => {
                    console.warn('[物畅其流] 周转量分析接口请求失败', err)
                    this.showEmpty()
                })
                .finally(() => {
                    this.loading = false
                })
        },
        renderChart() {
            if (!this.chart) return
            // 纵轴上限按数据自适应，4 等分刻度（数据已换算为亿吨公里）
            const axisMax = buildTurnoverAxisMax(this.seriesConfig)
            const axisStep = axisMax / 4

            const series = this.seriesConfig.map(item => ({
                name: item.name,
                type: 'line',
                data: item.data,
                smooth: false,
                symbol: 'emptyCircle',
                symbolSize: 8,
                label: valueLabel({
                    color: item.color,
                    formatter: params => params.value.toLocaleString()
                }),
                itemStyle: { color: item.color },
                lineStyle: { color: item.color, width: 2 },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: item.area[0] },
                            { offset: 1, color: item.area[1] }
                        ]
                    }
                }
            }))

            this.chart.setOption({
                tooltip: tooltip({
                    formatter: params => {
                        const rows = params.map(item => `${item.marker}${item.seriesName}：${item.value.toLocaleString()} 亿吨公里`)
                        return `${params[0].axisValue} 年<br />${rows.join('<br />')}`
                    }
                }),
                legend: {
                    top: 0,
                    right: 0,
                    icon: 'circle',
                    itemWidth: 8,
                    itemHeight: 8,
                    itemGap: 16,
                    textStyle: { color: '#243c60', fontSize: 12 }
                },
                grid: grid({ left: 0, right: 10, top: 34, bottom: 4 }),
                xAxis: categoryAxis(this.years, {
                    boundaryGap: false,
                    axisLabel: { color: '#4a5b7d', fontSize: 12 }
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: axisMax,
                    interval: axisStep,
                    name: '亿吨公里',
                    nameGap: 8,
                    nameTextStyle: { color: '#424f6a', fontSize: 12, align: 'left' },
                    axisLabel: {
                        color: '#4a5b7d',
                        fontSize: 12,
                        formatter: value => value.toLocaleString()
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
