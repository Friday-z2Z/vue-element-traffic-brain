<template>
    <div class="parking-detail">
        <div class="parking-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.name }}</strong></span>
            <span class="parking-detail__crumb-from">来自 停车场情况</span>
            <button class="parking-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 基础信息：KPI + 档案字段（数据源标记 易港通·停车场备案库） -->
        <section class="parking-detail__card">
            <div class="parking-detail__card-head">
                <div class="parking-detail__card-title">停车场基础信息</div>
                <span class="parking-detail__tag">易港通 · 停车场备案库</span>
                <span class="parking-detail__tag parking-detail__tag--day">日更新</span>
            </div>
            <div class="parking-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="parking-detail__kpi">
                    <div class="parking-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="parking-detail__kpi-value">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="parking-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="parking-detail__kv" :class="{ 'parking-detail__kv--wide': item.span === 2 }">
                    <span class="parking-detail__kv-label">{{ item.label }}</span>
                    <span class="parking-detail__kv-value">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 近 12 个月日均停车辆趋势 -->
        <section class="parking-detail__card">
            <div class="parking-detail__card-title">近 12 个月日均停车辆（辆次）</div>
            <div v-if="monthly.length || !loaded" ref="chart" class="parking-detail__chart" />
            <Empty v-else icon-hide auto description="暂无数据" />
        </section>

        <!-- 今日分时段车位使用 -->
        <section class="parking-detail__card">
            <div class="parking-detail__card-head">
                <div class="parking-detail__card-title">今日分时段车位使用</div>
                <FreightExportButton :columns="slotsColumns" :rows="slotsRows" filename="今日分时段车位使用" />
            </div>
            <div class="parking-detail__table">
                <div class="parking-detail__row parking-detail__row--head" :style="gridStyle(slotsColumns)">
                    <span v-for="column in slotsColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="rowItem in slotsRows" :key="rowItem[0]" class="parking-detail__row" :style="gridStyle(slotsColumns)">
                    <span v-for="(cell, index) in rowItem" :key="index">{{ cell }}</span>
                </div>
                <Empty v-if="loaded && !slotsRows.length" icon-hide auto description="暂无数据" />
            </div>
        </section>

        <!-- 近 6 日进出与占用 -->
        <section class="parking-detail__card">
            <div class="parking-detail__card-title">近 6 日进出与占用</div>
            <div class="parking-detail__table">
                <div class="parking-detail__row parking-detail__row--head" :style="gridStyle(recentColumns)">
                    <span v-for="column in recentColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="rowItem in recentRows" :key="rowItem[0]" class="parking-detail__row" :style="gridStyle(recentColumns)">
                    <span v-for="(cell, index) in rowItem" :key="index">{{ cell }}</span>
                </div>
                <Empty v-if="loaded && !recentRows.length" icon-hide auto description="暂无数据" />
            </div>
        </section>
    </div>
</template>

<script>
import FreightExportButton from './FreightExportButton'
import EChartMixin from '@/views/screen/mixins/echarts'
import Empty from '@/components/Empty'
import { loadFacilityData, displayValue, displayTime, rate } from './facilityData'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
export default {
    name: 'ParkingDetail',
    components: { FreightExportButton, Empty },
    mixins: [EChartMixin],
    props: {
        // 停车场明细列表点击行：name / regionName / capacity / reservationCount 为真实接口值
        row: {
            type: Object,
            required: true
        }
    },
    data() {
        const format = value => value == null ? '-' : Number(value).toLocaleString()
        const capacity = format(this.row.capacity)
        const occupied = format(this.row.occupied)
        const reservation = format(this.row.reservationCount)
        const vacancy = this.row.available != null && Number(this.row.capacity) > 0 ? (Number(this.row.available) / Number(this.row.capacity) * 100).toFixed(1) + '%' : '-'
        return {
            kpis: [
                { label: '泊位总数', value: capacity, unit: ' 个' },
                { label: '当日预约', value: reservation, unit: ' 单' },
                { label: '当前在停', value: occupied, unit: ' 辆' },
                { label: '车位空置率', value: vacancy, unit: '' }
            ],
            kvList: [
                { label: '停车场名称', value: this.row.name || '-' },
                { label: '停车场编码', value: this.row.recordCode || '-' },
                { label: '所在区县', value: this.row.regionName || '-' },
                { label: '停车场类型', value: '-' },
                { label: '泊位总数', value: capacity },
                { label: '当前在停', value: occupied },
                { label: '详细地址', value: '-', span: 2 },
                { label: '运营单位', value: '-' },
                { label: '开放时间', value: '-' },
                { label: '预约方式', value: '-' },
                { label: '联系人 / 电话', value: '-' },
                { label: '接入时间', value: '-' },
                { label: '更新时间', value: '-' }
            ],
            slotsColumns: ['时段', '进场车次', '出场车次', '在停车辆', '占用率'],
            slotsRows: [],
            monthly: [],
            recentColumns: ['日期', '进场车次', '出场车次', '峰值占用', '周转率'],
            recentRows: [],
            // 数据加载完成标记：加载中图表区保持骨架，完成后无数据显示暂无数据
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
            const profile = data.profile || {}
            const labels = { '停车场类型': ({ inside: '港内停车场', external: '外部停车场' })[profile.locationType], '详细地址': profile.address, '运营单位': profile.operatorName, '开放时间': profile.openingHours, '预约方式': profile.bookingMethod, '联系人 / 电话': [profile.contactName, profile.contactPhone].filter(Boolean).join(' / '), '接入时间': profile.joinedOn, '更新时间': displayTime(profile.updatedAt) }
            this.kvList = this.kvList.map(item => Object.prototype.hasOwnProperty.call(labels, item.label) ? { ...item, value: displayValue(labels[item.label]) } : item)
            const slots = data.observations.filter(r => r.periodType === 'slot' && r.recordDate === this.row.recordDate).sort((a, b) => String(a.periodLabel).localeCompare(String(b.periodLabel)))
            this.slotsRows = slots.map(r => [displayValue(r.periodLabel), displayValue(r.inCount), displayValue(r.outCount), displayValue(r.occupied), rate(r.occupied, r.capacity)])
            this.recentRows = data.observations.filter(r => r.periodType === 'day').sort((a, b) => String(b.recordDate).localeCompare(String(a.recordDate))).slice(0, 6).map(r => [r.recordDate, displayValue(r.inCount), displayValue(r.outCount), rate(r.peakOccupied, r.capacity), displayValue(r.turnoverRate)])
            this.monthly = data.observations.filter(r => r.periodType === 'month' && r.averageOccupied != null).sort((a, b) => String(a.recordDate).localeCompare(String(b.recordDate)))
            this.loaded = true
            // 空数据时图表容器被 Empty 占位替换，释放已挂载的实例避免对脱离节点的渲染
            if (!this.monthly.length && this.destroyChart) this.destroyChart()
            this.renderChart()
        },
        gridStyle(columns) {
            // 首列时段/日期更宽，其余等分
            return { gridTemplateColumns: `minmax(96px, 1.4fr) repeat(${columns.length - 1}, minmax(0, 1fr))` }
        },
        renderChart() {
            if (!this.chart) return
            const months = this.monthly.map(item => String(item.recordDate).slice(0, 7))
            const values = this.monthly.map(item => item.averageOccupied)
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => `${params[0].axisValue}<br />${params[0].marker}日均停车辆 ${params[0].value.toLocaleString()} 辆次`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0 }),
                xAxis: categoryAxis(months, { axisLabel: axisLabel({ fontSize: 11, interval: 0 }) }),
                // scale: true 不强制从 0 起，ECharts 自动取整刻度（避免出现 210/180/170 这类挤在一起的刻度）
                yAxis: valueAxis({
                    scale: true,
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '日均停车辆',
                    type: 'line',
                    data: values,
                    smooth: false,
                    symbol: 'emptyCircle',
                    symbolSize: 7,
                    itemStyle: { color: '#2F6BFF' },
                    lineStyle: { color: '#2F6BFF', width: 2 },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: 'rgba(47, 124, 245, 0.25)' },
                                { offset: 1, color: 'rgba(47, 124, 245, 0.02)' }
                            ]
                        }
                    }
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.parking-detail {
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
    // 裸标题（卡片直接子级，无 card-head 包裹）与下方内容的间距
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
        &--wide { grid-column: span 2; }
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
        &:nth-child(even):not(.parking-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__export { margin-left: auto; }
}
</style>
