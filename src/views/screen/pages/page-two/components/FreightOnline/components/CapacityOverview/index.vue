<template>
    <ScreenModule title="运力规模总览" gap="8px">
        <template #extra>
            <ScreenFilterBar>
                <ScreenDatePicker v-model="year" type="year" :clearable="false" :editable="false" class="capacity-overview__year" />
            </ScreenFilterBar>
        </template>

        <!-- 遮罩只盖内容区，模块标题与日期筛选保持可见 -->
        <div v-loading="loading" class="capacity-overview__loading" @click="$emit('drill')">
            <div v-if="months.length" ref="chart" class="capacity-overview__chart" />
            <Empty v-else icon-hide auto />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenFilterBar, ScreenModule, ScreenDatePicker } from '@/views/screen/components'
import Empty from '@/components/Empty'
import { getCurrentYear } from '@/views/screen/utils/date'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis, valueLabel } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import { getCapacityOverview } from '@/api/screen/freight'
import { toNum, hasValue, formatPeriodLabel, pickData } from '../../../../utils'

export default {
    name: 'CapacityOverview',
    components: { ScreenFilterBar, ScreenModule, ScreenDatePicker, Empty },
    mixins: [EChartMixin],
    data() {
        return {
            // 数据加载中：面板遮罩盖在骨架之上，请求结束后按数据情况展示图表或空状态
            loading: true,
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
            this.fetchData()
        }
    },
    mounted() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            this.loading = true
            getCapacityOverview({ year: Number(this.year), subjectType: this.subjectType })
                .then(res => {
                    const data = pickData(res)
                    const trend = (data && data.trend) || []
                    if (!trend.length) {
                        // 失败 / NO_DATA / 空列表：与空状态同语义
                        this.showEmpty()
                        return
                    }
                    this.months = trend.map(item => formatPeriodLabel(item.month))
                    this.normal = trend.map(item => hasValue(item.normalCount) ? toNum(item.normalCount, null) : null)
                    this.expired = trend.map(item => hasValue(item.expiredCount) ? toNum(item.expiredCount, null) : null)
                    this.added = trend.map(item => hasValue(item.newCount) ? toNum(item.newCount, null) : null)
                    this.ensureChart()
                })
                .catch(err => {
                    console.warn('[物畅其流] 运力规模总览接口请求失败', err)
                    this.showEmpty()
                })
                .finally(() => {
                    this.loading = false
                })
        },
        showEmpty() {
            this.months = []
            this.normal = []
            this.expired = []
            this.added = []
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
        renderChart(replay = false) {
            if (!this.chart) return
            const { months, normal, expired, added } = this
            if (replay) this.chart.clear()
            // 纵轴上限按数据自适应，避免写死导致截断
            const stackMax = Math.max(...normal.map((value, index) => (value == null ? 0 : value) + (expired[index] == null ? 0 : expired[index])), 1)
            const lineMax = Math.max(...added.filter(value => value != null), 1)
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
                grid: grid({ left: 8, right: 8, top: 58, bottom: 0 }),
                tooltip: tooltip({
                    formatter: params => {
                        const rows = params
                            .filter(p => p.seriesName !== '顶面')
                            .map(p => {
                                const value = Array.isArray(p.value) ? p.value[2] : p.value
                                return `${p.marker}${p.seriesName}：${value == null ? '-' : value}`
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
                        data: normal.map((value, index) => value == null || expired[index] == null ? null : 160),
                        base: normal.map((value, index) => value == null || expired[index] == null ? null : value + expired[index]),
                        color: '#FFC17A',
                        barWidth: 22,
                        solid: true,
                        // 堆叠柱只在最顶端显示一次合计，段内不再标数值
                        label: {
                            color: '#1b3a63',
                            formatter: (raw, top, index) => normal[index] == null || expired[index] == null ? '-' : normal[index] + expired[index]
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
