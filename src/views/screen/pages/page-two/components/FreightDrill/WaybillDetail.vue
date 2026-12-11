<template>
    <div class="waybill-detail">
        <div class="waybill-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.recordCode }}</strong></span>
            <span class="waybill-detail__crumb-from">来自 进口电子货运单情况分析</span>
            <button class="waybill-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 运单信息：KPI + 档案字段（数据源标记 易港通·电子运单） -->
        <section class="waybill-detail__card">
            <div class="waybill-detail__card-head">
                <div class="waybill-detail__card-title">运单信息</div>
                <span class="waybill-detail__tag">易港通 · 电子运单</span>
                <span class="waybill-detail__tag waybill-detail__tag--day">日更新</span>
            </div>
            <div class="waybill-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="waybill-detail__kpi">
                    <div class="waybill-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="waybill-detail__kpi-value" :style="kpi.style">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="waybill-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="waybill-detail__kv">
                    <span class="waybill-detail__kv-label">{{ item.label }}</span>
                    <span class="waybill-detail__kv-value" :style="item.style">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 本单各环节耗时 -->
        <section class="waybill-detail__card">
            <div class="waybill-detail__card-title">本单各环节耗时（分钟）</div>
            <div v-if="stages.length || !loaded" ref="chart" class="waybill-detail__chart" />
            <Empty v-else icon-hide auto description="暂无数据" />
        </section>

        <!-- 运单节点轨迹 -->
        <section class="waybill-detail__card">
            <div class="waybill-detail__card-head">
                <div class="waybill-detail__card-title">运单节点轨迹</div>
                <FreightExportButton :columns="trackColumns" :rows="tracks" filename="运单节点轨迹" />
            </div>
            <div class="waybill-detail__table">
                <div class="waybill-detail__row waybill-detail__row--head" :style="gridStyleOf(trackColumns.length, true)">
                    <span v-for="column in trackColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="track in tracks" :key="track[0] + track[1]" class="waybill-detail__row" :style="gridStyleOf(trackColumns.length, true)">
                    <template v-for="(cell, index) in track">
                        <span v-if="index === track.length - 1" :key="index + '-status'" :style="statusStyle(cell)">{{ cell }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
                <Empty v-if="loaded && !tracks.length" icon-hide auto description="暂无数据" />
            </div>
        </section>

        <!-- 关联单证 -->
        <section class="waybill-detail__card">
            <div class="waybill-detail__card-head">
                <div class="waybill-detail__card-title">关联单证</div>
                <FreightExportButton :columns="docColumns" :rows="docs" filename="关联单证" />
            </div>
            <div class="waybill-detail__table">
                <div class="waybill-detail__row waybill-detail__row--head" :style="gridStyleOf(docColumns.length)">
                    <span v-for="column in docColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="doc in docs" :key="doc[0] + doc[1]" class="waybill-detail__row" :style="gridStyleOf(docColumns.length)">
                    <template v-for="(cell, index) in doc">
                        <span v-if="index === doc.length - 1" :key="index + '-status'" :style="statusStyle(cell)">{{ cell }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
                <Empty v-if="loaded && !docs.length" icon-hide auto description="暂无数据" />
            </div>
        </section>
    </div>
</template>

<script>
import FreightExportButton from './FreightExportButton'
import EChartMixin from '@/views/screen/mixins/echarts'
import Empty from '@/components/Empty'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { getPortRecords } from '@/api/screen/freight'
import { displayValue } from './facilityData'

const STATUS_COLORS = { 已完成: '#14a06e', 进行中: '#e6822a', 待执行: '#e6822a' }
const WAYBILL_STATUS = { pending: '待处理', in_transit: '运输中', unloaded: '已卸货', completed: '已完成', cancelled: '已取消' }
const formatTime = value => {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })
}

export default {
    name: 'WaybillDetail',
    components: { FreightExportButton, Empty },
    mixins: [EChartMixin],
    props: {
        // 申请列表点击行：waybillNo/shipper/carrier/plate/goods/weight
        row: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            events: [], documents: [],
            // 数据加载完成标记：完成后无数据显示暂无数据占位
            loaded: false,
            trackColumns: ['时间', '节点', '作业地点', '状态'],
            docColumns: ['单证类型', '单证编号', '流转时间', '状态']
        }
    },
    computed: {
        // 本单各环节耗时柱图数据（节点事件两两推导），空时图表区显示暂无数据
        stages() {
            const stages = []
            this.events.slice(1).forEach((item, index) => {
                const previous = this.events[index]
                const elapsed = (new Date(item.occurredAt) - new Date(previous.occurredAt)) / 60000
                if (Number.isFinite(elapsed) && elapsed >= 0) stages.push(`${previous.nodeName}→${item.nodeName}`)
            })
            return stages
        },
        kpis() {
            return [
                { label: '货重', value: this.row.cargoWeight == null ? '-' : this.row.cargoWeight, unit: ' 吨', style: {}},
                { label: '运单状态', value: WAYBILL_STATUS[this.row.status] || '-', unit: '', style: {}},
                { label: '申报时长', value: this.row.declarationMinutes == null ? '-' : this.row.declarationMinutes, unit: ' 分钟', style: {}},
                { label: '节点进度', value: Number(this.row.plannedNodeCount) > 0 && this.events.length && this.events.every(item => ['completed', 'processing', 'pending', '已完成', '进行中', '待执行'].includes(item.status)) ? `${this.events.filter(item => item.status === 'completed' || item.status === '已完成').length}/${this.row.plannedNodeCount}` : '-', unit: '', style: {}}
            ]
        },
        kvList() {
            const r = this.row
            const direction = { inbound: '进港', outbound: '出港' }
            return [
                { label: '运单号', value: r.recordCode || '-' },
                { label: '运单类型', value: direction[r.direction] || '-' },
                { label: '托运方', value: r.shipperName || '-' },
                { label: '承运企业', value: r.carrierName || '-' },
                { label: '车牌号', value: r.plateNo || '-' },
                { label: '驾驶员 / 电话', value: `${displayValue(r.driverName)} / ${displayValue(r.driverPhone)}` },
                { label: '货物名称', value: r.cargoName || '-' },
                { label: '箱号 / 箱型', value: `${displayValue(r.boxNo)} / ${displayValue(r.boxType)}` },
                { label: '箱量', value: r.boxCount == null ? '-' : r.boxCount },
                { label: '货重', value: r.cargoWeight == null ? '-' : r.cargoWeight + ' 吨' },
                { label: '起运地', value: r.origin || '-' },
                { label: '目的地', value: r.destination || '-' },
                { label: '申报时间', value: formatTime(r.declaredAt) },
                { label: '当前节点', value: r.currentNode || '-' },
                { label: '数据来源', value: '易港通 · 电子运单' },
                { label: '更新时间', value: formatTime(r.updatedAt) }
            ]
        },
        tracks() { return this.events.map(item => [formatTime(item.occurredAt), item.nodeName || '-', item.location || '-', item.status || '-']) },
        docs() { return this.documents.map(item => [item.documentType || '-', item.documentCode || '-', formatTime(item.occurredAt), item.status || '-']) }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
        this.loadData()
    },
    methods: {
        async loadData() {
            try {
                if (!this.row.id || !this.row.asOfDate) return
                const end = new Date(this.row.asOfDate + 'T00:00:00Z')
                const start = new Date(Date.UTC(end.getUTCFullYear() - 9, end.getUTCMonth(), end.getUTCDate()))
                end.setUTCDate(end.getUTCDate() + 1)
                const params = { waybillId: this.row.id, dataVersion: this.row.dataVersion, dateFrom: start.toISOString().slice(0, 10), dateTo: end.toISOString().slice(0, 10) }
                const results = await Promise.allSettled([
                    getPortRecords('/v1/freight/port/waybill-events', params),
                    getPortRecords('/v1/freight/port/waybill-documents', params)
                ])
                this.events = results[0].status === 'fulfilled' ? results[0].value.records.sort((a, b) => String(a.occurredAt).localeCompare(String(b.occurredAt))) : []
                this.documents = results[1].status === 'fulfilled' ? results[1].value.records : []
                this.renderChart()
            } finally {
                this.loaded = true
                // 空数据时图表容器被 Empty 占位替换，释放已挂载的实例
                if (!this.stages.length && this.destroyChart) this.destroyChart()
            }
        },
        gridStyleOf(count, isTrack = false) {
            return { gridTemplateColumns: isTrack ? '2fr 0.7fr 4fr 1fr' : `repeat(${count}, minmax(0, 1fr))` }
        },
        statusStyle(status) {
            return { color: STATUS_COLORS[status] || '#2d4066', fontWeight: 600 }
        },
        renderChart() {
            if (!this.chart) return
            const stages = this.stages
            const values = []
            this.events.slice(1).forEach((item, index) => {
                const previous = this.events[index]
                const elapsed = (new Date(item.occurredAt) - new Date(previous.occurredAt)) / 60000
                if (Number.isFinite(elapsed) && elapsed >= 0) values.push(Number(elapsed.toFixed(1)))
            })
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => `${params[0].marker}${params[0].axisValue} ${params[0].value} 分钟`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0, containLabel: true }),
                xAxis: categoryAxis(stages, { axisLabel: axisLabel({ fontSize: 10, interval: 0 }) }),
                yAxis: valueAxis({
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '环节耗时',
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
.waybill-detail {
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
        background: #fff;
        border: 0;
        border-radius: 8px;
        overflow: hidden;
    }
    &__kv {
        display: flex;
        gap: 8px;
        padding: 10px 4px;
        border-bottom: 1px dashed #e2ecf9;
        background: #fff;
        font-size: 12px;
    }
    &__kv-label { flex-shrink: 0; color: #8697ad; }
    &__kv-value { color: #192b48; font-weight: 600; overflow-wrap: anywhere; }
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
        &:nth-child(even):not(.waybill-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__export { margin-left: auto; }
}
</style>
