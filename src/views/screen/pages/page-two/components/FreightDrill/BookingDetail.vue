<template>
    <div class="booking-detail">
        <div class="booking-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.name }}</strong></span>
            <span class="booking-detail__crumb-from">来自 预约情况（{{ typeLabel }}）</span>
            <button class="booking-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 预约情况：KPI + 档案字段（数据源标记 易港通·预约进场记录） -->
        <section class="booking-detail__card">
            <div class="booking-detail__card-head">
                <div class="booking-detail__card-title">预约情况</div>
                <span class="booking-detail__tag">易港通 · 预约进场记录</span>
                <span class="booking-detail__tag booking-detail__tag--day">日更新</span>
            </div>
            <div class="booking-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="booking-detail__kpi">
                    <div class="booking-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="booking-detail__kpi-value">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="booking-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="booking-detail__kv">
                    <span class="booking-detail__kv-label">{{ item.label }}</span>
                    <span class="booking-detail__kv-value">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 近 12 个月该场预约量趋势 -->
        <section class="booking-detail__card">
            <div class="booking-detail__card-title">近 12 个月该场预约量（单）</div>
            <div v-if="trendMonths.length || !loaded" ref="chart" class="booking-detail__chart" />
            <Empty v-else icon-hide auto description="暂无数据" />
        </section>

        <!-- 该场预约记录 -->
        <section class="booking-detail__card">
            <div class="booking-detail__card-head">
                <div class="booking-detail__card-title">该场预约记录</div>
                <FreightExportButton :columns="recordColumns" :rows="records" filename="该场预约记录" />
            </div>
            <div class="booking-detail__table">
                <div class="booking-detail__row booking-detail__row--head" :style="gridStyleOf(recordColumns.length)">
                    <span v-for="column in recordColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="record in records" :key="record[0]" class="booking-detail__row" :style="gridStyleOf(recordColumns.length)">
                    <template v-for="(cell, index) in record">
                        <span v-if="index === record.length - 1" :key="index + '-status'" :class="cell.className">{{ cell.text }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
                <Empty v-if="loaded && !records.length" icon-hide auto description="暂无数据" />
            </div>
        </section>

        <!-- 分时段预约与履约 -->
        <section class="booking-detail__card">
            <div class="booking-detail__card-head">
                <div class="booking-detail__card-title">分时段预约与履约</div>
                <FreightExportButton :columns="periodColumns" :rows="periods" filename="分时段预约与履约" />
            </div>
            <div class="booking-detail__table">
                <div class="booking-detail__row booking-detail__row--head" :style="gridStyleOf(periodColumns.length)">
                    <span v-for="column in periodColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="period in periods" :key="period[0]" class="booking-detail__row" :style="gridStyleOf(periodColumns.length)">
                    <span v-for="(cell, index) in period" :key="index">{{ cell }}</span>
                </div>
                <Empty v-if="loaded && !periods.length" icon-hide auto description="暂无数据" />
            </div>
        </section>
    </div>
</template>

<script>
import FreightExportButton from './FreightExportButton'
import EChartMixin from '@/views/screen/mixins/echarts'
import Empty from '@/components/Empty'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { getReservationRecords } from '@/api/screen/freight'
import { dailyReservations, reservationKpis, reservationPeriods } from './reservationStats'

const STATUS = { reserved: '待入场', arrived: '已入场', cancelled: '已取消', completed: '已完成' }
const showTime = value => {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })
}

export default {
    name: 'BookingDetail',
    components: { FreightExportButton, Empty },
    mixins: [EChartMixin],
    props: {
        // 预约列表点击行。
        row: {
            type: Object,
            required: true
        },
        // parking 停车场预约 / yard 堆场预约
        type: {
            type: String,
            default: 'parking'
        }
    },
    data() {
        return {
            items: null,
            // 数据加载完成标记：完成后无数据显示暂无数据占位
            loaded: false,
            recordColumns: this.type === 'yard'
                ? ['预约单号', '车牌号', '预约时段', '箱型', '到场时间', '状态']
                : ['预约单号', '车牌号', '预约时段', '到场时间', '状态'],
            periodColumns: ['时段', '预约单', '已到场', '履约率', '平均等待']
        }
    },
    computed: {
        typeLabel() { return this.type === 'yard' ? '堆场' : '停车场' },
        daily() { return dailyReservations(this.items, this.row.recordDate) },
        kpis() { return reservationKpis(this.items, this.daily) },
        kvList() {
            const cancelled = this.items === null ? '-' : this.daily.filter(item => item.status === 'cancelled').length
            const waits = this.daily.filter(item => item.waitingMinutes != null).map(item => Number(item.waitingMinutes))
            return [
                { label: `${this.typeLabel}名称`, value: this.row.name || '-' },
                { label: '设施ID', value: this.row.facilityId || '-' },
                { label: '所在区县', value: this.row.regionName || '-' },
                { label: '当日预约', value: this.kpis[0].value },
                { label: '已入场', value: this.kpis[1].value },
                { label: '待入场', value: this.kpis[2].value },
                { label: '已取消', value: cancelled },
                { label: '履约率', value: this.kpis[3].value },
                { label: '平均场内等待', value: waits.length ? (waits.reduce((a, b) => a + b, 0) / waits.length).toFixed(1) + ' 分钟' : '-' },
                { label: '预约通道', value: this.row.channel || '-' },
                { label: '数据来源', value: '易港通 · 预约进场记录' },
                { label: '统计日期', value: this.row.recordDate || '-' }
            ]
        },
        records() {
            return (this.items || []).slice().sort((a, b) => String(b.recordDate).localeCompare(String(a.recordDate))).map(item => {
                const cells = [item.recordCode || '-', item.plateNo || '-', item.slot || '-']
                if (this.type === 'yard') cells.push(item.boxType || '-')
                cells.push(showTime(item.arrivedAt), { text: STATUS[item.status] || '-', className: 'booking-detail__status' })
                return cells
            })
        },
        periods() { return reservationPeriods(this.daily) },
        // 预约量趋势月份（真实预约记录按月聚合）
        trendMonths() {
            const counts = {}
            ;(this.items || []).forEach(item => {
                if (item.recordDate) {
                    const month = String(item.recordDate).slice(0, 7)
                    counts[month] = (counts[month] || 0) + 1
                }
            })
            return Object.keys(counts).sort()
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
        this.loadRecords()
    },
    methods: {
        async loadRecords() {
            try {
                const date = new Date(this.row.recordDate + 'T00:00:00Z')
                if (Number.isNaN(date.getTime()) || !this.row.facilityId) return
                const from = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - 11, 1))
                const to = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1))
                this.items = await getReservationRecords({ facilityId: this.row.facilityId, type: this.type, dateFrom: from.toISOString().slice(0, 10), dateTo: to.toISOString().slice(0, 10), dataVersion: this.row.dataVersion })
                this.renderChart()
            } catch (err) {
                this.items = null
                console.warn('[甬港畅通] 预约明细查询失败', err)
            } finally {
                this.loaded = true
                // 空数据时图表容器被 Empty 占位替换，释放已挂载的实例
                if (!this.trendMonths.length && this.destroyChart) this.destroyChart()
            }
        },
        gridStyleOf(count) {
            return { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }
        },
        renderChart() {
            if (!this.chart) return
            const months = this.trendMonths
            const counts = {}
            ;(this.items || []).forEach(item => {
                if (item.recordDate) {
                    const month = String(item.recordDate).slice(0, 7)
                    counts[month] = (counts[month] || 0) + 1
                }
            })
            const values = months.map(month => counts[month])
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => `${params[0].axisValue}<br />${params[0].marker}预约量 ${params[0].value.toLocaleString()} 单`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0 }),
                xAxis: categoryAxis(months, { axisLabel: axisLabel({ fontSize: 11, interval: 0 }) }),
                yAxis: valueAxis({
                    scale: true,
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '预约量',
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
.booking-detail {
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
        &:nth-child(even):not(.booking-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__status {
        // grid 子项默认 stretch 会把标签背景拉通整列，收缩为内容宽度的胶囊
        justify-self: start;
        width: fit-content;
        padding: 1px 8px;
        font-size: 12px;
        border-radius: 3px;
        &--ok { color: #14a06e; background: rgba(30, 181, 122, .12); }
        &--warn { color: #e6822a; background: rgba(255, 157, 92, .14); }
        &--bad { color: #d84545; background: rgba(216, 69, 69, .1); }
    }
    &__export { margin-left: auto; }
}
</style>
