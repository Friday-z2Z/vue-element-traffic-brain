<template>
    <div class="saturation-detail">
        <div class="saturation-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.name }}</strong></span>
            <span class="saturation-detail__crumb-from">来自 县市区占比情况（停车场）</span>
            <button class="saturation-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 饱和情况：KPI + 档案字段（数据源标记 易港通·停车场闸口实时） -->
        <section class="saturation-detail__card">
            <div class="saturation-detail__card-head">
                <div class="saturation-detail__card-title">饱和情况</div>
                <span class="saturation-detail__tag">易港通 · 停车场闸口实时</span>
                <span class="saturation-detail__tag saturation-detail__tag--day">日更新</span>
            </div>
            <div class="saturation-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="saturation-detail__kpi">
                    <div class="saturation-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="saturation-detail__kpi-value" :style="kpi.style">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="saturation-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="saturation-detail__kv">
                    <span class="saturation-detail__kv-label">{{ item.label }}</span>
                    <span class="saturation-detail__kv-value" :style="item.style">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 今日 24 小时车位利用率 -->
        <section class="saturation-detail__card">
            <div class="saturation-detail__card-title">今日 24 小时车位利用率（%）</div>
            <div v-if="slotObservations.length || !loaded" ref="chart" class="saturation-detail__chart" />
            <Empty v-else icon-hide auto description="暂无数据" />
        </section>

        <!-- 今日分时段饱和度 -->
        <section class="saturation-detail__card">
            <div class="saturation-detail__card-head">
                <div class="saturation-detail__card-title">今日分时段饱和度</div>
                <FreightExportButton :columns="periodColumns" :rows="periods" filename="今日分时段饱和度" />
            </div>
            <div class="saturation-detail__table">
                <div class="saturation-detail__row saturation-detail__row--head" :style="gridStyleOf(periodColumns.length)">
                    <span v-for="column in periodColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="period in periods" :key="period[0]" class="saturation-detail__row" :style="gridStyleOf(periodColumns.length)">
                    <template v-for="(cell, index) in period">
                        <span v-if="index === period.length - 1" :key="index + '-level'" :style="levelStyle(cell)">{{ cell }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
                <Empty v-if="loaded && !periods.length" icon-hide auto description="暂无数据" />
            </div>
        </section>

        <!-- 近 6 日利用率 -->
        <section class="saturation-detail__card">
            <div class="saturation-detail__card-head">
                <div class="saturation-detail__card-title">近 6 日利用率</div>
                <FreightExportButton :columns="recentColumns" :rows="recents" filename="近六日利用率" />
            </div>
            <div class="saturation-detail__table">
                <div class="saturation-detail__row saturation-detail__row--head" :style="gridStyleOf(recentColumns.length)">
                    <span v-for="column in recentColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="recent in recents" :key="recent[0]" class="saturation-detail__row" :style="gridStyleOf(recentColumns.length)">
                    <span v-for="(cell, index) in recent" :key="index">{{ cell }}</span>
                </div>
                <Empty v-if="loaded && !recents.length" icon-hide auto description="暂无数据" />
            </div>
        </section>
    </div>
</template>

<script>
import FreightExportButton from './FreightExportButton'
import EChartMixin from '@/views/screen/mixins/echarts'
import Empty from '@/components/Empty'
import { loadFacilityData, displayValue, rate } from './facilityData'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
const LEVEL_COLORS = { 高: '#d84545', 中: '#e6822a', 低: '#14a06e' }

export default {
    name: 'SaturationDetail',
    components: { FreightExportButton, Empty },
    mixins: [EChartMixin],
    props: {
        // 饱和度清单点击行派生：name/regionName/utilization/vacancy/level
        row: {
            type: Object,
            required: true
        }
    },
    data() {
        const format = value => value == null ? '-' : Number(value).toLocaleString()
        return {
            kpis: [
                { label: '停车位利用率', value: this.row.utilization || '-', unit: '', style: {}},
                { label: '空置率', value: this.row.vacancy || '-', unit: '', style: {}},
                { label: '饱和等级', value: this.row.level || '-', unit: '', style: {}},
                { label: '高峰时段', value: '-', unit: '', style: {}}
            ],
            kvList: [
                { label: '停车场名称', value: this.row.name || '-' },
                { label: '所在区县', value: this.row.regionName || '-' },
                { label: '泊位总数', value: format(this.row.capacity) },
                { label: '当前在停', value: format(this.row.occupied) },
                { label: '停车位利用率', value: this.row.utilization || '-' },
                { label: '空置率', value: this.row.vacancy || '-' },
                { label: '饱和等级', value: this.row.level || '-' },
                { label: '高峰时段', value: '-' },
                { label: '日均周转', value: '-' },
                { label: '统计时间', value: this.row.recordDate || '-' },
                { label: '数据来源', value: '易港通 · 停车场闸口' }
            ],
            periodColumns: ['时段', '在停车辆', '可用泊位', '利用率', '饱和等级'],
            periods: [],
            slotObservations: [],
            recentColumns: ['日期', '日均在停', '峰值在停', '利用率', '空置率'],
            recents: [],
            // 数据加载完成标记：完成后无数据显示暂无数据占位
            loaded: false
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
        this.loadData()
    },
    methods: {
        async loadData() {
            const data = await loadFacilityData(this.row, 'parking')
            this.slotObservations = data.observations.filter(r => r.periodType === 'slot' && r.recordDate === this.row.recordDate).sort((a, b) => String(a.periodLabel).localeCompare(String(b.periodLabel)))
            this.periods = this.slotObservations.map(r => [displayValue(r.periodLabel), displayValue(r.occupied), displayValue(r.available), rate(r.occupied, r.capacity), ({ high: '高', medium: '中', low: '低' })[r.saturationLevel] || '-'])
            const peak = this.slotObservations.filter(r => r.occupied != null && Number(r.capacity) > 0).sort((a, b) => Number(b.occupied) / Number(b.capacity) - Number(a.occupied) / Number(a.capacity))[0]
            this.kpis = this.kpis.map(item => item.label === '高峰时段' ? { ...item, value: peak ? displayValue(peak.periodLabel) : '-' } : item)
            const today = data.observations.filter(r => r.periodType === 'day' && r.recordDate === this.row.recordDate)
            this.kvList = this.kvList.map(item => item.label === '高峰时段' ? { ...item, value: peak ? displayValue(peak.periodLabel) : '-' } : item.label === '日均周转' ? { ...item, value: today.length === 1 ? displayValue(today[0].turnoverRate) : '-' } : item)
            this.recents = data.observations.filter(r => r.periodType === 'day').sort((a, b) => String(b.recordDate).localeCompare(String(a.recordDate))).slice(0, 6).map(r => [r.recordDate, displayValue(r.averageOccupied), displayValue(r.peakOccupied), rate(r.averageOccupied, r.capacity), rate(r.available, r.capacity)])
            this.loaded = true
            // 空数据时图表容器被 Empty 占位替换，释放已挂载的实例
            if (!this.slotObservations.length && this.destroyChart) this.destroyChart()
            this.renderChart()
        },
        gridStyleOf(count) {
            return { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }
        },
        levelStyle(level) {
            return { color: LEVEL_COLORS[level] || '#2d4066', fontWeight: 600 }
        },
        renderChart() {
            if (!this.chart) return
            const values = this.slotObservations.map(item => item.occupied != null && Number(item.capacity) > 0 ? Number((Number(item.occupied) / Number(item.capacity) * 100).toFixed(1)) : null)
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => `${params[0].axisValue} 时段<br />${params[0].marker}车位利用率 ${params[0].value}%`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0 }),
                xAxis: categoryAxis(this.slotObservations.map(item => item.periodLabel), { axisLabel: axisLabel({ fontSize: 11, interval: 0 }) }),
                yAxis: valueAxis({
                    max: 100,
                    interval: 20,
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '车位利用率',
                    type: 'bar',
                    barWidth: 26,
                    itemStyle: {
                        borderRadius: [4, 4, 0, 0],
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: '#8FBFFF' },
                                { offset: 1, color: '#2F6BFF' }
                            ]
                        }
                    },
                    data: values
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.saturation-detail {
    // 设计画布 1080 下弹窗正文可用高度（卡片区 1000 - 头部/边框/内边距），超出部分内部滚动
    max-height: 860px;
    overflow-y: auto;
    &::-webkit-scrollbar {
        width: 6px;
    }
    &::-webkit-scrollbar-thumb {
        background: rgba(120, 150, 190, 0.4);
        border-radius: 3px;
    }
    &__breadcrumb {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 16px;
        color: #8697ad;
        font-size: 12px;
        strong { color: #2d4066; }
    }
    &__back {
        margin-left: auto;
        color: #2f7cf5;
        border: 0;
        background: transparent;
        cursor: pointer;
    }
    &__card {
        padding: 14px 16px;
        margin-bottom: 14px;
        background: #fbfdff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__card-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }
    &__card-title {
        position: relative;
        padding-left: 9px;
        color: #2d4066;
        font-weight: 600;
        &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 3px;
            bottom: 3px;
            width: 3px;
            border-radius: 2px;
            background: #2f7cf5;
        }
    }
    &__card > &__card-title {
        margin-bottom: 12px;
    }
    &__tag {
        padding: 1px 8px;
        color: #2f7cf5;
        font-size: 11px;
        background: rgba(47, 124, 245, .08);
        border-radius: 3px;
        &--day { color: #e6822a; background: rgba(255, 157, 92, .12); }
    }
    &__kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 14px;
    }
    &__kpi {
        padding: 12px 14px;
        background: #f2f8ff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__kpi-label { color: #8697ad; font-size: 12px; }
    &__kpi-value {
        margin-top: 4px;
        color: #1f6bd6;
        font-size: 22px;
        font-weight: 700;
        font-family: 'D-DIN', 'DIN Alternate', sans-serif;
        small { color: #8697ad; font-size: 12px; font-weight: normal; }
    }
    &__kv-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1px;
        background: #e2ecf9;
        border: 1px solid #e2ecf9;
        border-radius: 8px;
        overflow: hidden;
    }
    &__kv {
        display: flex;
        gap: 8px;
        padding: 10px 12px;
        background: #fff;
        font-size: 12px;
    }
    &__kv-label { flex-shrink: 0; color: #8697ad; }
    &__kv-value { color: #2d4066; }
    &__chart {
        height: 220px;
        margin-top: 4px;
    }
    &__table {
        border: 1px solid #dbe8f8;
        border-radius: 8px;
        overflow: hidden;
    }
    &__row {
        display: grid;
        gap: 8px;
        align-items: center;
        min-height: 38px;
        padding: 0 14px;
        color: #2d4066;
        font-size: 13px;
        span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        &:nth-child(even):not(.saturation-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__export { margin-left: auto; }
}
</style>
