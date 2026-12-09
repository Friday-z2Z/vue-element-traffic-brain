<template>
    <ScreenModule title="运力规模总览" gap="8px">
        <template #extra>
            <ScreenFilterBar>
                <ScreenDatePicker v-model="year" type="year" :clearable="false" :editable="false" class="capacity-overview__year" />
            </ScreenFilterBar>
        </template>

        <div ref="chart" class="capacity-overview__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenFilterBar, ScreenModule, ScreenDatePicker } from '@/views/screen/components'
import { getCurrentYear } from '@/views/screen/utils/date'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import { getCapacityOverview } from '@/api/screen/freight'
import { toNum, formatPeriodLabel } from '../../../../utils'

export default {
    name: 'CapacityOverview',
    components: { ScreenFilterBar, ScreenModule, ScreenDatePicker },
    mixins: [EChartMixin],
    data() {
        return {
            year: getCurrentYear(),
            // TODO 统计主体预留：待与后端确认默认主体或接入顶部 tab 联动
            subjectType: 'vehicle',
            months: [],
            normal: [],
            expired: [],
            added: []
        }
    },
    watch: {
        year() {
            this.fetchData().then(() => this.renderChart(true))
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => {
            this.fetchData().then(() => this.renderChart())
        })
    },
    methods: {
        fetchData() {
            return getCapacityOverview({ year: Number(this.year), subjectType: this.subjectType })
                .then(res => {
                    const trend = (res.data && res.data.trend) || []
                    this.months = trend.map(item => formatPeriodLabel(item.month))
                    this.normal = trend.map(item => toNum(item.normalCount))
                    this.expired = trend.map(item => toNum(item.expiredCount))
                    this.added = trend.map(item => toNum(item.newCount))
                })
                .catch(() => {})
        },
        renderChart(replay = false) {
            if (!this.chart) return
            const { months, normal, expired, added } = this
            if (replay) this.chart.clear()
            // 纵轴上限按数据自适应，避免写死导致截断
            const stackMax = Math.max(...normal.map((value, index) => value + expired[index]), 1)
            const lineMax = Math.max(...added, 1)
            const stackStep = Math.ceil(stackMax / 4)
            const lineStep = Math.ceil(lineMax / 4)

            this.chart.setOption({
                legend: {
                    left: 0,
                    top: 0,
                    itemWidth: 14,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { fontSize: 11 },
                    data: ['在册正常', '资质过期', '新增备案']
                },
                grid: grid({ left: 8, right: 8, top: 28, bottom: 0 }),
                tooltip: tooltip({
                    formatter: params => {
                        const rows = params
                            .filter(p => p.seriesName !== '顶面')
                            .map(p => {
                                const value = Array.isArray(p.value) ? p.value[2] : p.value
                                return `${p.marker}${p.seriesName}：${value}`
                            })
                        return rows.length ? `${params[0].axisValue}<br />${rows.join('<br />')}` : ''
                    }
                }),
                xAxis: categoryAxis(months, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: [
                    valueAxis({
                        min: 0,
                        max: stackStep * 4,
                        interval: stackStep,
                        axisLabel: { color: '#4a5b7d', fontSize: 10 }
                    }),
                    valueAxis({
                        min: 0,
                        max: lineStep * 4,
                        interval: lineStep,
                        axisLabel: { color: '#4a5b7d', fontSize: 10 },
                        splitLine: { show: false }
                    })
                ],
                series: [
                    bar3DSeries({
                        name: '在册正常',
                        data: normal,
                        color: '#40B4A5',
                        barWidth: 22,
                        solid: true,
                        z: 2
                    }),
                    bar3DSeries({
                        name: '资质过期',
                        data: expired,
                        base: normal,
                        color: '#FFAF63',
                        barWidth: 22,
                        solid: true,
                        z: 3
                    }),
                    bar3DSeries({
                        name: '顶面',
                        data: normal.map(() => 160),
                        base: normal.map((value, index) => value + expired[index]),
                        color: '#FFC17A',
                        barWidth: 22,
                        solid: true,
                        // 堆叠柱只在最顶端显示一次合计，段内不再标数值
                        label: {
                            color: '#1b3a63',
                            formatter: (raw, top, index) => normal[index] + expired[index]
                        },
                        z: 4,
                        seriesTooltip: { show: false }
                    }),
                    {
                        name: '新增备案',
                        type: 'line',
                        yAxisIndex: 1,
                        data: added,
                        smooth: false,
                        symbol: 'emptyCircle',
                        label: valueLabel({ color: '#2D87FF' }),
                        lineStyle: { width: 2, color: '#2D87FF' },
                        itemStyle: { color: '#2D87FF' },
                        z: 5
                    }
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
