<template>
    <div class="yard-detail">
        <div class="yard-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.name }}</strong></span>
            <span class="yard-detail__crumb-from">来自 设施情况（堆场）</span>
            <button class="yard-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 堆场基础信息来自堆场快照 -->
        <section class="yard-detail__card">
            <div class="yard-detail__card-head">
                <div class="yard-detail__card-title">堆场基础信息</div>
                <span class="yard-detail__tag">易港通 · 堆场备案库</span>
                <span class="yard-detail__tag yard-detail__tag--day">日更新</span>
            </div>
            <div class="yard-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="yard-detail__kpi">
                    <div class="yard-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="yard-detail__kpi-value">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="yard-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="yard-detail__kv" :class="{ 'yard-detail__kv--wide': item.span === 2 }">
                    <span class="yard-detail__kv-label">{{ item.label }}</span>
                    <span class="yard-detail__kv-value">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 近 12 个月堆存量趋势 -->
        <section class="yard-detail__card">
            <div class="yard-detail__card-title">近 12 个月堆存量（TEU）</div>
            <div v-if="monthly.length || !loaded" ref="chart" class="yard-detail__chart" />
            <Empty v-else icon-hide auto description="暂无数据" />
        </section>

        <!-- 箱型与堆存结构 -->
        <section class="yard-detail__card">
            <div class="yard-detail__card-head">
                <div class="yard-detail__card-title">箱型与堆存结构</div>
                <FreightExportButton :columns="columns" :rows="boxes" filename="箱型与堆存结构" />
            </div>
            <div class="yard-detail__table">
                <div class="yard-detail__row yard-detail__row--head" :style="gridStyleOf(columns.length)">
                    <span v-for="column in columns" :key="column">{{ column }}</span>
                </div>
                <div v-for="box in boxes" :key="box[0]" class="yard-detail__row" :style="gridStyleOf(columns.length)">
                    <span v-for="(cell, index) in box" :key="index">{{ cell }}</span>
                </div>
                <Empty v-if="loaded && !boxes.length" icon-hide auto description="暂无数据" />
            </div>
        </section>

        <!-- 近 6 日进出港作业 -->
        <section class="yard-detail__card">
            <div class="yard-detail__card-head">
                <div class="yard-detail__card-title">近 6 日进出港作业</div>
                <FreightExportButton :columns="operationsColumns" :rows="operations" filename="近六日进出港作业" />
            </div>
            <div class="yard-detail__table">
                <div class="yard-detail__row yard-detail__row--head" :style="gridStyleOf(operationsColumns.length)">
                    <span v-for="column in operationsColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="operation in operations" :key="operation[0]" class="yard-detail__row" :style="gridStyleOf(operationsColumns.length)">
                    <span v-for="(cell, index) in operation" :key="index">{{ cell }}</span>
                </div>
                <Empty v-if="loaded && !operations.length" icon-hide auto description="暂无数据" />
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
    name: 'YardDetail',
    components: { FreightExportButton, Empty },
    mixins: [EChartMixin],
    props: {
        // 堆场使用列表点击行：name/regionName/capacity(箱区容量 TEU)/reservation(今日预约)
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
        const rateText = this.row.emptyBoxCount != null && Number(this.row.occupied) > 0 ? (Number(this.row.emptyBoxCount) / Number(this.row.occupied) * 100).toFixed(1) + '%' : '-'
        return {
            kpis: [
                { label: '箱区容量', value: capacity, unit: ' TEU' },
                { label: '当前在场', value: occupied, unit: ' TEU' },
                { label: '今日预约', value: reservation, unit: ' 单' },
                { label: '空箱率', value: rateText, unit: '' }
            ],
            kvList: [
                { label: '堆场名称', value: this.row.name || '-' },
                { label: '堆场编码', value: this.row.recordCode || '-' },
                { label: '所在区县', value: this.row.regionName || '-' },
                { label: '堆场类型', value: ({ container: '集装箱', bulk: '散货', dangerous: '危货', empty: '空箱' })[this.row.type] || '-' },
                { label: '箱区容量', value: `${capacity} TEU` },
                { label: '当前在场', value: `${occupied} TEU` },
                { label: '详细地址', value: '-', span: 2 },
                { label: '运营单位', value: '-' },
                { label: '作业时间', value: '-' },
                { label: '空箱率', value: rateText },
                { label: '接入时间', value: '-' },
                { label: '更新时间', value: '-' }
            ],
            columns: ['箱型', '在场箱量', '箱型占比', '平均堆存天'],
            boxes: [],
            monthly: [],
            operationsColumns: ['日期', '进场箱量', '出场箱量', '在场箱量', '周转率'],
            operations: [],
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
            const data = await loadFacilityData(this.row, 'yard')
            const profile = data.profile || {}
            const labels = { '详细地址': profile.address, '运营单位': profile.operatorName, '作业时间': profile.openingHours, '接入时间': profile.joinedOn, '更新时间': displayTime(profile.updatedAt) }
            this.kvList = this.kvList.map(item => Object.prototype.hasOwnProperty.call(labels, item.label) ? { ...item, value: displayValue(labels[item.label]) } : item)
            const total = data.boxes.length && data.boxes.every(item => item.boxCount != null && item.boxCount !== '' && Number.isFinite(Number(item.boxCount))) ? data.boxes.reduce((sum, item) => sum + Number(item.boxCount), 0) : null
            this.boxes = data.boxes.map(item => [displayValue(item.boxType), displayValue(item.boxCount), rate(item.boxCount, total), displayValue(item.averageDays)])
            this.operations = data.observations.filter(r => r.periodType === 'day').sort((a, b) => String(b.recordDate).localeCompare(String(a.recordDate))).slice(0, 6).map(r => [r.recordDate, displayValue(r.inCount), displayValue(r.outCount), displayValue(r.occupied), displayValue(r.turnoverRate)])
            this.monthly = data.observations.filter(r => r.periodType === 'month' && r.occupied != null).sort((a, b) => String(a.recordDate).localeCompare(String(b.recordDate)))
            this.loaded = true
            // 空数据时图表容器被 Empty 占位替换，释放已挂载的实例
            if (!this.monthly.length && this.destroyChart) this.destroyChart()
            this.renderChart()
        },
        gridStyleOf(count) {
            return { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }
        },
        renderChart() {
            if (!this.chart) return
            const months = this.monthly.map(item => String(item.recordDate).slice(0, 7))
            const values = this.monthly.map(item => item.occupied)
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => `${params[0].axisValue}<br />${params[0].marker}堆存量 ${params[0].value.toLocaleString()} TEU`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0 }),
                xAxis: categoryAxis(months, { axisLabel: axisLabel({ fontSize: 11, interval: 0 }) }),
                yAxis: valueAxis({
                    scale: true,
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '堆存量',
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
.yard-detail {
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
        &:nth-child(even):not(.yard-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__export { margin-left: auto; }
}
</style>
