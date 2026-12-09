<template>
    <ScreenPanel fill class="freight-volume" title="货运量分析" :body-padding="14">
        <template #extra>
            <span class="freight-volume__subtitle">各运输方式年度货运量对比</span>
        </template>

        <div class="freight-volume__stats">
            <div v-for="(item, index) in stats" :key="item.key" class="freight-volume__stat">
                <span :class="['freight-volume__icon', { 'is-alt': index === 1 }]">
                    <img :src="item.icon" :alt="item.label">
                </span>
                <div class="freight-volume__info">
                    <span class="freight-volume__label">{{ item.label }}</span>
                    <div class="freight-volume__value">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                </div>
            </div>
        </div>

        <div ref="chart" class="freight-volume__chart" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { volumeStats, buildVolumeSeries, buildVolumeAxisMax } from './data'
import { getFreightVolumes } from '@/api/screen/freight'
import { toRate, getBusinessYear } from '../../../../utils'

export default {
    name: 'FreightVolumePanel',
    components: { ScreenPanel },
    mixins: [EChartMixin],
    data() {
        return {
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            stats: volumeStats,
            years: [],
            seriesConfig: []
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => {
            this.fetchData()
        })
    },
    methods: {
        fetchData() {
            getFreightVolumes({ year: this.year })
                .then(res => {
                    const data = res.data || {}
                    this.stats = [
                        { key: 'total', label: '年货运总量', value: String(data.total || 0), unit: '亿吨', icon: volumeStats[0].icon },
                        { key: 'water', label: '水路占比', value: String(toRate(data.waterShare)), unit: '%', icon: volumeStats[1].icon }
                    ]
                    const built = buildVolumeSeries(data.series || {})
                    this.years = built.years
                    this.seriesConfig = built.seriesConfig
                    this.renderChart()
                })
                .catch(() => {})
        },
        renderChart() {
            if (!this.chart) return
            // 纵轴上限按数据自适应，8 等分刻度
            const axisMax = buildVolumeAxisMax(this.seriesConfig)
            const axisStep = Math.ceil(axisMax / 8000) * 1000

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
                        const rows = params.map(item => `${item.marker}${item.seriesName}：${item.value.toLocaleString()} 万吨`)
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
                    name: '万吨',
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
