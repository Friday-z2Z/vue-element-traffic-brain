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

export default {
    name: 'CapacityOverview',
    components: { ScreenFilterBar, ScreenModule, ScreenDatePicker },
    mixins: [EChartMixin],
    props: {
        points: { type: Array, default: () => [] }
    },
    data() {
        return { year: getCurrentYear() }
    },
    watch: {
        points: {
            deep: true,
            handler() { this.renderChart() }
        },
        year(value) { this.$emit('year-change', value) }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
        this.bindDrill()
    },
    methods: {
        bindDrill() {
            let tries = 0
            const tick = () => {
                if (this._destroyed || this._drillBound) return
                if (this.chart) {
                    this._drillBound = true
                    this.chart.on('click', params => {
                        if (!params || params.componentType === 'legend') return
                        const point = (this.points || [])[params.dataIndex] || {}
                        const name = params.seriesName || ''
                        let kind = 'za'
                        if (name === '新增') kind = 'xz'
                        else if (name === '资质过期' || name === '顶面') kind = 'lq'
                        this.$emit('drill', { month: point.label || params.name || '', kind })
                    })
                    return
                }
                if (++tries <= 60) requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
        },
        renderChart() {
            if (!this.chart) return
            const points = this.points || []
            const labels = points.map(item => item.label)
            const normal = points.map(item => item.normal || 0)
            const expired = points.map(item => item.expired || 0)
            const added = points.map(item => item.added || 0)
            const stackPeak = Math.max(1, ...normal.map((value, index) => value + expired[index]))
            const addedPeak = Math.max(1, ...added)
            const stackMax = Math.ceil(stackPeak * 1.2)
            const addedMax = Math.ceil(addedPeak * 1.2)
            const topBand = normal.map(() => Math.max(1, Math.round(stackMax * 0.03)))
            this.chart.setOption({
                // data 仅用于排除辅助系列“顶面”
                legend: {
                    left: 0,
                    top: 0,
                    itemWidth: 14,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { fontSize: 11 },
                    data: ['资质正常', '资质过期', '新增']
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
                xAxis: categoryAxis(labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: [
                    valueAxis({
                        min: 0,
                        max: stackMax,
                        interval: Math.ceil(stackMax / 3),
                        axisLabel: { color: '#4a5b7d', fontSize: 10 }
                    }),
                    valueAxis({
                        min: 0,
                        max: addedMax,
                        interval: Math.ceil(addedMax / 3),
                        axisLabel: { color: '#4a5b7d', fontSize: 10 },
                        splitLine: { show: false }
                    })
                ],
                series: [
                    bar3DSeries({
                        name: '资质正常',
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
                        data: topBand,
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
                        name: '新增',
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
