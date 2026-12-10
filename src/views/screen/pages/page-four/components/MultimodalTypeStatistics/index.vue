<template>
    <ScreenModule hide-icon title="联运量分类型统计" gap="6px" fill class="multimodal-type-statistics">
        <template #extra>
            <DrillMore title="联运量分类型统计" subtitle="通道与联运企业" :tabs="drillTabs" />
        </template>
        <div ref="chart" class="multimodal-type-statistics__chart" />
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule } from '@/views/screen/components'
import DrillMore from '../industryWidgets/DrillMore'
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import { months, seriesData } from './data'

export default {
    name: 'MultimodalTypeStatistics',
    components: { ScreenModule, DrillMore },
    mixins: [EChartMixin, industryRecords],
    props: {
        drillTabs: { type: Array, default: () => [] }
    },
    data() {
        return { months, seriesData }
    },
    watch: {
        records() {
            this.renderChart()
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption({
                animationDuration: 600,
                legend: {
                    top: 0,
                    right: 0,
                    itemWidth: 8,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { color: '#7f97bd', fontSize: 12 },
                    data: ['海铁联运量', '江海河联运量']
                },
                tooltip: tooltip({
                    formatter: params => {
                        const rows = params
                            .filter(point => Array.isArray(point.value))
                            .map(point => `${point.marker}${point.seriesName}：${point.value[2]}`)
                        return rows.length ? `${params[0].axisValue}<br />${rows.join('<br />')}` : ''
                    }
                }),
                grid: grid({ left: 8, right: 8, top: 30, bottom: 0 }),
                xAxis: categoryAxis(this.months, {
                    axisLabel: axisLabel({ color: '#7089b2', fontSize: 12, interval: 0 })
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: 100,
                    interval: 25,
                    axisLabel: axisLabel({ color: '#7f97bd', fontSize: 12 }),
                    splitLine: splitLine('rgba(214,229,247,0.9)')
                }),
                series: [
                    bar3DSeries({
                        name: '海铁联运量',
                        data: this.shell(this.seriesData).seRail,
                        color: '#2f6bff',
                        barWidth: 22,
                        solid: true,
                        z: 2
                    }),
                    bar3DSeries({
                        name: '江海河联运量',
                        data: this.shell(this.seriesData).riverSea,
                        base: this.shell(this.seriesData).seRail,
                        color: '#ffa53d',
                        barWidth: 22,
                        solid: true,
                        z: 3
                    })
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
