<template>
    <div class="bills-overview">
        <!-- 页签：电子运单 / 流量流向 -->
        <div class="bills-overview__tabs">
            <button v-for="tab in tabs" :key="tab.key" type="button" class="bills-overview__tab" :class="{ 'is-active': activeTab === tab.key }" @click="activeTab = tab.key">{{ tab.label }}</button>
        </div>

        <!-- 电子运单页签：双图 + 企业排名 TOP8 + 申请列表（新版原型渲染结构） -->
        <div v-show="activeTab === 'bills'">
            <div class="bills-overview__charts">
                <section v-for="panel in panels" :key="panel.ref" class="bills-overview__card">
                    <div class="bills-overview__card-head">
                        <div class="bills-overview__card-title">{{ panel.title }}</div>
                        <span v-for="tag in panel.tags" :key="tag" class="bills-overview__tag" :class="{ 'bills-overview__tag--day': tag === '日/月/年更新' }">{{ tag }}</span>
                    </div>
                    <div v-if="!loaded || panelHasData(panel.ref)" :ref="panel.ref" class="bills-overview__chart" />
                    <Empty v-else icon-hide auto description="暂无数据" />
                </section>
            </div>

            <section class="bills-overview__card">
                <div class="bills-overview__card-head">
                    <div class="bills-overview__card-title">企业会员完成能力排名 TOP8</div>
                    <span class="bills-overview__tag">TOP8</span>
                    <span class="bills-overview__tag">按单量</span>
                    <span class="bills-overview__tag">运输</span>
                </div>
                <div v-if="!loaded || panelHasData('topRef')" ref="topRef" class="bills-overview__chart bills-overview__chart--top" />
                <Empty v-else icon-hide auto description="暂无数据" />
            </section>

            <section class="bills-overview__card">
                <div class="bills-overview__card-head">
                    <div class="bills-overview__card-title">电子运单申请列表</div>
                    <FreightExportButton :count="filteredListRows.length" :columns="listColumns" :rows="filteredListRows" filename="电子运单申请列表" />
                </div>
                <div class="bills-overview__filters">
                    <span>运单号</span>
                    <el-input v-model.trim="waybillKeyword" size="mini" clearable placeholder="请输入运单号" />
                </div>
                <div class="bills-overview__table">
                    <div class="bills-overview__row bills-overview__row--head" :style="gridStyleOf(listColumns.length)">
                        <span v-for="column in listColumns" :key="column">{{ column }}</span>
                    </div>
                    <div v-for="row in filteredListRows" :key="row[0]" class="bills-overview__row bills-overview__row--clickable" :style="gridStyleOf(listColumns.length)" @click="emitDetail(row)">
                        <span v-for="(cell, index) in row" :key="index">{{ cell }}</span>
                    </div>
                    <div v-if="!filteredListRows.length" class="bills-overview__empty">暂无匹配的运单</div>
                </div>
            </section>
        </div>

        <!-- 流量流向页签：双横条图（省内货源地 TOP7 + 省外流向 TOP6） -->
        <div v-show="activeTab === 'flows'">
            <div class="bills-overview__charts">
                <section v-for="flow in flowPanels" :key="flow.ref" class="bills-overview__card">
                    <div class="bills-overview__card-head">
                        <div class="bills-overview__card-title">{{ flow.title }}</div>
                        <span class="bills-overview__tag">卡口+卫星定位+易港通</span>
                    </div>
                    <div v-if="!loaded || panelHasData(flow.ref)" :ref="flow.ref" class="bills-overview__chart bills-overview__chart--source" />
                    <Empty v-else icon-hide auto description="暂无数据" />
                </section>
            </div>
        </div>
    </div>
</template>

<script>
import FreightExportButton from './FreightExportButton'
import Empty from '@/components/Empty'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { getPortRecords } from '@/api/screen/freight'
import { getBusinessYear } from '../../utils'

const BAR_STYLE = {
    borderRadius: [3, 3, 0, 0],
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
}

export default {
    name: 'BillsOverview',
    components: { FreightExportButton, Empty },
    props: {
        // 主面板带入的初始页签（bill 电子运单 / flows 流量流向）
        initialTab: {
            type: String,
            default: 'bills'
        }
    },
    data() {
        return {
            tabs: [
                { key: 'bills', label: '电子运单' },
                { key: 'flows', label: '流量流向' }
            ],
            activeTab: ['flows', 'bills'].includes(this.initialTab) ? this.initialTab : 'bills',
            panels: [
                { ref: 'stackRef', title: '集卡进出场量(总装/进港/出港)+同比', tags: ['易港通', '日/月/年更新'] },
                { ref: 'priceRef', title: '集卡运价动向分析', tags: ['易港通', '日/月/年更新'] }
            ],
            listColumns: ['运单号', '托运方', '承运企业', '车牌号', '货物名称', '货重(吨)'],
            waybillKeyword: '',
            waybills: [],
            gateStats: [],
            prices: [],
            flows: [],
            chartMap: {},
            // 数据加载完成标记：完成后无数据的图表显示暂无数据占位
            loaded: false
        }
    },
    computed: {
        gateSeries() {
            const byDate = {}
            this.gateStats.forEach(item => {
                if (!item.recordDate) return
                if (!byDate[item.recordDate]) byDate[item.recordDate] = { date: item.recordDate, inbound: 0, outbound: 0, count: 0, yoy: null }
                const group = byDate[item.recordDate]
                group.inbound = group.inbound == null || item.inboundTrips == null || item.inboundTrips === '' ? null : group.inbound + Number(item.inboundTrips)
                group.outbound = group.outbound == null || item.outboundTrips == null || item.outboundTrips === '' ? null : group.outbound + Number(item.outboundTrips)
                group.count++
                group.yoy = item.yearOnYear == null ? null : Number(item.yearOnYear)
            })
            return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date))
        },
        listRows() {
            return this.waybills.map(item => {
                const row = [item.recordCode || '-', item.shipperName || '-', item.carrierName || '-', item.plateNo || '-', item.cargoName || '-', item.cargoWeight == null ? '-' : item.cargoWeight]
                row.record = item
                return row
            })
        },
        flowPanels() {
            const rank = (direction, provinceField, locationField, sameProvince, limit) => {
                const groups = {}
                this.flows.forEach(item => {
                    const province = item[provinceField]
                    const location = item[locationField]
                    if (item.direction !== direction || !province || (province === '33') !== sameProvince || !location || item.trips == null) return
                    groups[location] = (groups[location] || 0) + Number(item.trips)
                })
                return Object.entries(groups).sort((a, b) => b[1] - a[1]).slice(0, limit)
            }
            const source = rank('inbound', 'originProvinceCode', 'origin', true, 7)
            const outside = rank('outbound', 'destinationProvinceCode', 'destination', false, 6)
            return [
                { ref: 'sourceRef', title: '省内货源地 TOP7', names: source.map(x => x[0]), values: source.map(x => Number((x[1] / 10000).toFixed(2))) },
                { ref: 'outsideRef', title: '省外流向 TOP6', names: outside.map(x => x[0]), values: outside.map(x => Number((x[1] / 10000).toFixed(2))) }
            ]
        },
        topCompanies() {
            const counts = {}
            this.waybills.forEach(item => { if (item.status === 'completed' && item.carrierName) counts[item.carrierName] = (counts[item.carrierName] || 0) + 1 })
            return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8)
        },
        filteredListRows() {
            if (!this.waybillKeyword) return this.listRows
            return this.listRows.filter(row => String(row[0]).includes(this.waybillKeyword))
        }
    },
    watch: {
        // 弹窗重复打开时主面板可能带不同的初始页签
        initialTab(value) {
            if (['flows', 'bills'].includes(value)) this.activeTab = value
        },
        // 页签 v-show 隐藏时宽高为 0，切入可见后再初始化/恢复对应图表
        activeTab(tab) {
            this.$nextTick(() => this.ensureTabCharts(tab))
        }
    },
    mounted() {
        this.$nextTick(() => this.ensureTabCharts(this.activeTab))
        this.loadData()
    },
    beforeDestroy() {
        Object.values(this.chartMap).forEach(chart => chart.dispose())
        this.chartMap = {}
    },
    methods: {
        async loadData() {
            try {
                const filters = { year: getBusinessYear() }
                const bills = await getPortRecords('/v1/freight/port/waybills', filters)
                this.waybills = bills.records.map(row => ({ ...row, dataVersion: bills.meta && bills.meta.dataVersion, asOfDate: bills.meta && bills.meta.asOfDate }))
                if (bills.meta && bills.meta.dataVersion) filters.dataVersion = bills.meta.dataVersion
                const results = await Promise.allSettled([
                    getPortRecords('/v1/freight/port/gate-statistics', filters),
                    getPortRecords('/v1/freight/port/container-prices', filters),
                    getPortRecords('/v1/freight/port/flow-records', filters)
                ])
                this.gateStats = results[0].status === 'fulfilled' ? results[0].value.records.sort((a, b) => String(a.recordDate).localeCompare(String(b.recordDate))) : []
                this.prices = results[1].status === 'fulfilled' ? results[1].value.records.sort((a, b) => String(a.recordDate).localeCompare(String(b.recordDate))) : []
                this.flows = results[2].status === 'fulfilled' ? results[2].value.records : []
                Object.values(this.chartMap).forEach(chart => chart.dispose())
                this.chartMap = {}
                this.loaded = true
                this.$nextTick(() => this.ensureTabCharts(this.activeTab))
            } catch (err) {
                console.warn('[甬港畅通] 运单分析查询失败', err)
                this.loaded = true
            }
        },
        // 图表容器是否已有真实数据（无数据时容器由 Empty 占位替换）
        panelHasData(refName) {
            if (refName === 'stackRef') return this.gateSeries.length > 0
            if (refName === 'priceRef') return this.prices.length > 0
            if (refName === 'topRef') return this.topCompanies.length > 0
            const flow = this.flowPanels.find(item => item.ref === refName)
            return flow ? flow.names.length > 0 : false
        },
        // 行点击 → 上抛电子运单详情数据
        emitDetail(row) {
            this.$emit('detail', row.record)
        },
        gridStyleOf(count) {
            return { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }
        },
        // 按页签懒初始化图表（已初始化过则只 resize，兼容隐藏期零尺寸）
        ensureTabCharts(tab) {
            const ensure = (refName, render) => {
                const el = this.$refs[refName]
                const el0 = Array.isArray(el) ? el[0] : el
                if (!el0) return
                if (!this.chartMap[refName]) {
                    const chart = this.$Echarts.init(el0, 'purple-light')
                    this.chartMap[refName] = chart
                    render(chart)
                } else {
                    this.chartMap[refName].resize()
                }
            }
            if (tab === 'flows') {
                this.flowPanels.forEach(flow => ensure(flow.ref, chart => this.renderFlowChart(chart, flow)))
                return
            }
            this.panels.forEach(panel => ensure(panel.ref, chart => this.renderPanelChart(chart, panel)))
            ensure('topRef', chart => this.renderTopChart(chart))
        },
        renderFlowChart(chart, flow) {
            // 横向条形：倒序让第一名在最上
            const names = flow.names.slice().reverse()
            const values = flow.values.slice().reverse()
            chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({ axisPointer: { type: 'shadow' }, formatter: params => `${params[0].marker}${params[0].name} ${params[0].value} 万趟` }),
                grid: grid({ left: 2, right: 36, top: 10, bottom: 0, containLabel: true }),
                xAxis: valueAxis({
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                yAxis: categoryAxis(names, { axisLabel: axisLabel({ fontSize: 11 }) }),
                series: [{
                    name: '趟次(万)',
                    type: 'bar',
                    barWidth: 14,
                    itemStyle: {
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
                    },
                    label: { show: true, position: 'right', color: '#2d4066', fontSize: 11 },
                    data: values
                }]
            }, true)
        },
        renderPanelChart(chart, panel) {
            if (panel.ref === 'stackRef') {
                // 堆叠柱（进港/出港）+ 同比折线，双 y 轴
                chart.setOption({
                    animationDuration: 600,
                    legend: { top: 0, itemWidth: 10, itemHeight: 10, textStyle: { color: '#5b7295', fontSize: 11 }},
                    tooltip: tooltip({ axisPointer: { type: 'shadow' }}),
                    grid: grid({ left: 24, right: 24, top: 30, bottom: 0 }),
                    xAxis: categoryAxis(this.gateSeries.map(item => item.date), { axisLabel: axisLabel({ fontSize: 10, interval: 'auto', hideOverlap: true }) }),
                    yAxis: [
                        valueAxis({ name: '万趟', axisLabel: axisLabel({ fontSize: 10 }), splitLine: splitLine('rgba(148, 180, 220, 0.3)') }),
                        valueAxis({ name: '%', axisLabel: axisLabel({ fontSize: 10 }), splitLine: { show: false }})
                    ],
                    series: [
                        { name: '进港', type: 'bar', stack: 'total', barMaxWidth: 16, itemStyle: { color: '#14B8A6' }, data: this.gateSeries.map(item => item.inbound == null ? null : item.inbound / 10000) },
                        { name: '出港', type: 'bar', stack: 'total', barMaxWidth: 16, itemStyle: { color: '#2F6BFF' }, data: this.gateSeries.map(item => item.outbound == null ? null : item.outbound / 10000) },
                        { name: '同比', type: 'line', yAxisIndex: 1, symbol: 'circle', symbolSize: 6, itemStyle: { color: '#FF9D5C' }, lineStyle: { color: '#FF9D5C', width: 2 }, data: this.gateSeries.map(item => item.count === 1 ? item.yoy : null) }
                    ]
                }, true)
                return
            }
            // 运价动向折线
            chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({ trigger: 'axis', formatter: params => `${params[0].axisValue}<br />${params[0].marker}集卡运价 ${params[0].value}` }),
                grid: grid({ left: 2, right: 6, top: 20, bottom: 0 }),
                xAxis: categoryAxis(this.prices.map(item => item.recordDate), { axisLabel: axisLabel({ fontSize: 10, interval: 'auto', hideOverlap: true }) }),
                yAxis: valueAxis({
                    axisLabel: axisLabel({ fontSize: 10 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '集卡运价',
                    type: 'line',
                    data: this.prices.map(item => item.price),
                    smooth: false,
                    symbol: 'emptyCircle',
                    symbolSize: 6,
                    itemStyle: { color: '#2F6BFF' },
                    lineStyle: { color: '#2F6BFF', width: 2 }
                }]
            }, true)
        },
        renderTopChart(chart) {
            // 横向条形：企业会员完成能力排名 TOP8（倒序让第一名在最上）
            const names = this.topCompanies.map(item => item[0]).reverse()
            const values = this.topCompanies.map(item => item[1]).reverse()
            chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({ axisPointer: { type: 'shadow' }, formatter: params => `${params[0].marker}${params[0].name} ${params[0].value} 单` }),
                grid: grid({ left: 2, right: 30, top: 8, bottom: 0, containLabel: true }),
                xAxis: valueAxis({ axisLabel: { show: false }, splitLine: { show: false }}),
                yAxis: categoryAxis(names, { axisLabel: axisLabel({ fontSize: 11 }) }),
                series: [{
                    name: '完成单量',
                    type: 'bar',
                    barWidth: 12,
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
.bills-overview {
    max-height: 860px;
    overflow-y: auto;
    &::-webkit-scrollbar {
        width: 6px;
    }
    &::-webkit-scrollbar-thumb {
        background: rgba(120, 150, 190, 0.4);
        border-radius: 3px;
    }
    &__tabs {
        display: flex;
        gap: 10px;
        margin-bottom: 14px;
    }
    &__tab {
        padding: 5px 18px;
        color: #5b7295;
        font-size: 13px;
        background: #eef4ff;
        border: 1px solid #dbe8f8;
        border-radius: 16px;
        cursor: pointer;
        &.is-active {
            color: #fff;
            background: #2f7cf5;
            border-color: #2f7cf5;
        }
    }
    &__kpis {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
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
    // 双图行内的卡片不吃兄弟间距（放在兄弟规则之后才能覆盖）
    &__charts &__card { margin-top: 0; }
    &__charts + &__card { margin-top: 0; }
    &__card-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }
    &__card-title {
        position: relative;
        padding-left: 9px;
        margin-right: auto;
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
    &__tag {
        padding: 1px 8px;
        color: #2f7cf5;
        font-size: 11px;
        background: rgba(47, 124, 245, .08);
        border-radius: 3px;
        &--day { color: #e6822a; background: rgba(255, 157, 92, .12); }
    }
    &__count {
        padding: 0 7px;
        line-height: 16px;
        color: #8697ad;
        font-size: 12px;
        background: rgba(47, 124, 245, .08);
        border-radius: 8px;
    }
    &__chart {
        height: 220px;
    }
    &__chart--top {
        height: 260px;
    }
    &__chart--source {
        height: 260px;
    }
    &__filters {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        color: #5b7295;
        font-size: 12px;
        .el-input { width: 190px; }
    }
    &__empty {
        padding: 20px 0;
        color: #8697ad;
        font-size: 13px;
        text-align: center;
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
        &:nth-child(even):not(.bills-overview__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__row--clickable { cursor: pointer; }
    &__export { margin-left: 0; }
}
</style>
