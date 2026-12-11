<template>
    <div class="yard-district">
        <!-- 覆盖区县从堆场快照计算；无来源的指标留空 -->
        <div class="yard-district__kpis">
            <div v-for="kpi in kpis" :key="kpi.label" class="yard-district__kpi">
                <div class="yard-district__kpi-label">{{ kpi.label }}</div>
                <div class="yard-district__kpi-value" :style="kpi.style">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
            </div>
        </div>

        <!-- 双图：区县月接入堆场分布（近 12 个月）+ 区县堆场对比 -->
        <div class="yard-district__charts">
            <section class="yard-district__card">
                <div class="yard-district__card-title">区县月接入堆场分布 · 近 12 个月</div>
                <div v-if="months.length || !loaded" :ref="'trendRef'" class="yard-district__chart" />
                <Empty v-else icon-hide auto description="暂无数据" />
            </section>
            <section class="yard-district__card">
                <div class="yard-district__card-title">区县堆场对比</div>
                <div v-if="districts.length || !loaded" :ref="'compareRef'" class="yard-district__chart" />
                <Empty v-else icon-hide auto description="暂无数据" />
            </section>
        </div>

        <!-- 明细清单 -->
        <section class="yard-district__card">
            <div class="yard-district__card-head">
                <div class="yard-district__card-title">明细清单</div>
                <FreightExportButton :columns="columns" :rows="rows" filename="堆场区县明细" />
            </div>
            <div class="yard-district__table">
                <div class="yard-district__row yard-district__row--head" :style="gridStyleOf(columns.length)">
                    <span v-for="column in columns" :key="column">{{ column }}</span>
                </div>
                <div v-for="row in rows" :key="row.record.id" class="yard-district__row yard-district__row--clickable" :style="gridStyleOf(columns.length)" @click="emitDetail(row)">
                    <template v-for="(cell, index) in row">
                        <span v-if="index === row.length - 1" :key="index + '-status'" :style="statusStyle(cell)">{{ cell }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
                <Empty v-if="loaded && !rows.length" icon-hide auto description="暂无数据" />
            </div>
        </section>
    </div>
</template>

<script>
import FreightExportButton from './FreightExportButton'
import Empty from '@/components/Empty'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { getFacilitySnapshots, getPortRecords } from '@/api/screen/freight'
import { getBusinessYear, getBusinessMonth } from '../../utils'

const STATUS_COLORS = { 紧张: '#d84545', 正常: '#e6822a', 充裕: '#14a06e' }

const BAR_STYLE = {
    borderRadius: [0, 4, 4, 0],
    color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 1,
        y2: 0,
        colorStops: [
            { offset: 0, color: '#2F6BFF' },
            { offset: 1, color: '#8FBFFF' }
        ]
    }
}

export default {
    name: 'YardDistrictDetail',
    components: { FreightExportButton, Empty },
    props: { regionCode: { type: String, default: '' }},
    data() {
        return {
            columns: ['堆场名称', '所在区县', '堆场容量(TEU)', '状态'],
            records: [],
            profiles: [],
            efficiency: null,
            observations: [],
            chartMap: {},
            // 数据加载完成标记：完成后无数据显示暂无数据占位
            loaded: false
        }
    },
    computed: {
        mergedRecords() {
            return this.records.map(record => {
                const matches = this.observations.filter(item => item.facilityId === record.facilityId && item.recordDate === record.recordDate)
                return { ...record, saturationLevel: matches.length === 1 ? matches[0].saturationLevel : null }
            })
        },
        rows() {
            return this.mergedRecords.map(record => {
                const row = [record.name || '-', record.regionName || '-', record.capacity == null ? '-' : Number(record.capacity).toLocaleString(), ({ high: '紧张', medium: '正常', low: '充裕' })[record.saturationLevel] || '-']
                row.record = record
                return row
            })
        },
        districts() {
            const counts = {}
            this.records.forEach(record => {
                if (record.regionCode) {
                    const key = record.regionCode
                    if (!counts[key]) counts[key] = { name: record.regionName || key, count: 0 }
                    counts[key].count++
                }
            })
            return Object.values(counts).sort((a, b) => b.count - a.count)
        },
        kpis() {
            return [
                { label: '覆盖区县', value: this.records.length ? this.districts.length : '-', unit: ' 个', style: {}},
                { label: '堆场平均周转率', value: this.efficiency && this.efficiency.yardMonthlyTurnover != null ? this.efficiency.yardMonthlyTurnover : '-', unit: ' 次/月', style: {}},
                { label: '环比', value: this.efficiency && this.efficiency.yardTurnoverMoM != null ? this.efficiency.yardTurnoverMoM : '-', unit: ' %', style: {}}
            ]
        },
        months() {
            if (!this.profiles.length || this.profiles.some(item => !item.joinedOn) || !this.records.length || !this.records[0].asOfDate) return []
            const asOf = new Date(this.records[0].asOfDate + 'T00:00:00Z')
            return Array.from({ length: 12 }, (_, index) => new Date(Date.UTC(asOf.getUTCFullYear(), asOf.getUTCMonth() - 11 + index, 1)).toISOString().slice(0, 7))
        }
    },
    watch: {
        records() {
            Object.keys(this.chartMap).forEach(key => this.renderChart(this.chartMap[key], key))
        },
        profiles() {
            Object.keys(this.chartMap).forEach(key => this.renderChart(this.chartMap[key], key))
        }
    },
    mounted() {
        this.loadRecords()
        this.$nextTick(() => {
            this.initChart('trendRef')
            this.initChart('compareRef')
        })
    },
    beforeDestroy() {
        Object.values(this.chartMap).forEach(chart => chart.dispose())
        this.chartMap = {}
    },
    methods: {
        async loadRecords() {
            try {
                const filters = { year: getBusinessYear(), month: getBusinessMonth() }
                if (this.regionCode) filters.regionCode = this.regionCode
                this.records = await getFacilitySnapshots('yard', filters)
                if (this.records.length) {
                    const result = await getPortRecords('/v1/freight/port/facility-profiles', { ...filters, type: 'yard', dataVersion: this.records[0].dataVersion })
                    this.profiles = result.records
                    const efficiency = await getPortRecords('/v1/freight/port/efficiency-statistics', { ...filters, dataVersion: this.records[0].dataVersion })
                    const dates = efficiency.records.map(row => row.recordDate).filter(Boolean).sort()
                    const latest = efficiency.records.filter(row => row.recordDate === dates[dates.length - 1])
                    this.efficiency = latest.length === 1 ? latest[0] : null
                    const observed = await getPortRecords('/v1/freight/port/facility-observations', { ...filters, type: 'yard', periodType: 'day', dataVersion: this.records[0].dataVersion })
                    this.observations = observed.records
                }
            } catch (err) {
                this.records = []
                console.warn('[甬港畅通] 堆场区县查询失败', err)
            } finally {
                this.loaded = true
                // 空数据的图表容器已被 Empty 占位替换，释放对应实例避免对脱离节点渲染
                if (!this.months.length) this.disposeChart('trendRef')
                if (!this.districts.length) this.disposeChart('compareRef')
            }
        },
        disposeChart(refName) {
            if (this.chartMap[refName]) {
                this.chartMap[refName].dispose()
                delete this.chartMap[refName]
            }
        },
        // 行点击 → 上抛区县详情数据
        emitDetail(row) {
            this.$emit('detail', { ...row.record, records: this.mergedRecords, isRegionScoped: !!this.regionCode })
        },
        gridStyleOf(count) {
            return { gridTemplateColumns: '2.2fr 1fr 1.2fr 0.8fr' }
        },
        statusStyle(status) {
            return { color: STATUS_COLORS[status] || '#2d4066', fontWeight: 600 }
        },
        initChart(refName) {
            const el = this.$refs[refName]
            const el0 = Array.isArray(el) ? el[0] : el
            if (!el0) return
            const chart = this.$Echarts.init(el0, 'purple-light')
            this.chartMap[refName] = chart
            this.renderChart(chart, refName)
        },
        renderChart(chart, refName) {
            if (!chart) return
            if (refName === 'trendRef') {
                const values = this.months.map(month => this.profiles.filter(item => String(item.joinedOn).startsWith(month)).length)
                chart.setOption({
                    animationDuration: 600,
                    tooltip: tooltip({
                        trigger: 'axis',
                        formatter: params => `${params[0].axisValue}<br />${params[0].marker}接入堆场 ${params[0].value} 个`
                    }),
                    grid: grid({ left: 2, right: 6, top: 20, bottom: 0 }),
                    xAxis: categoryAxis(this.months, { axisLabel: axisLabel({ fontSize: 10, interval: 1 }) }),
                    yAxis: valueAxis({
                        min: 0,
                        axisLabel: axisLabel({ fontSize: 10 }),
                        splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                    }),
                    series: [{
                        name: '接入堆场',
                        type: 'line',
                        data: values,
                        smooth: false,
                        symbol: 'emptyCircle',
                        symbolSize: 6,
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
                                    { offset: 0, color: 'rgba(47, 124, 245, 0.22)' },
                                    { offset: 1, color: 'rgba(47, 124, 245, 0.02)' }
                                ]
                            }
                        }
                    }]
                }, true)
                return
            }
            // 区县堆场对比：横向条形，值在条尾
            const names = this.districts.map(item => item.name).reverse()
            const values = this.districts.map(item => item.count).reverse()
            chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    axisPointer: { type: 'shadow' },
                    formatter: params => `${params[0].marker}${params[0].name} ${params[0].value}`
                }),
                grid: grid({ left: 2, right: 30, top: 10, bottom: 0 }),
                xAxis: valueAxis({
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                yAxis: categoryAxis(names, { axisLabel: axisLabel({ fontSize: 11 }) }),
                series: [{
                    name: '区县堆场对比',
                    type: 'bar',
                    barWidth: 14,
                    itemStyle: BAR_STYLE,
                    label: { show: true, position: 'right', color: '#2d4066', fontSize: 11 },
                    data: values
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.yard-district {
    &__kpis {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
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
    &__charts {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 14px;
    }
    &__card {
        padding: 14px 16px;
        background: #fbfdff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__card + &__card { margin-top: 14px; }
    &__charts &__card { margin-top: 0; }
    &__card-title {
        position: relative;
        padding-left: 9px;
        margin-bottom: 12px;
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
    &__card-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }
    &__card-head &__card-title { margin-bottom: 0; }
    &__chart {
        height: 220px;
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
        &:nth-child(even):not(.yard-district__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__row--clickable { cursor: pointer; }
    &__export { margin-left: auto; }
}
</style>
