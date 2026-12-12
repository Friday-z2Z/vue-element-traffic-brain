<template>
    <div class="ship-panel-root">
        <!-- 客运船舶专题下钻：side=left 渲染左列三区，side=right 渲染流量分析 -->
        <!-- 左列为独立 ScreenPanel（fill + grow 权重分配列高）；右列保持 sub 大面板 + 内嵌模块 -->
        <template v-if="side === 'left'">
            <ScreenPanel title="基础分析" fill :grow="1.5" class="ship-panel">
                <!-- 四卡 tab 切换（企业数 / 客船数 / 从业人员 / 航线数） -->
                <div class="ship-panel__stats">
                    <div
                        v-for="tab in statTabs"
                        :key="tab.key"
                        :class="['ship-panel__stat', { 'is-active': statTab === tab.key }]"
                        @click="statTab = tab.key"
                    >
                        <span class="ship-panel__stat-label">{{ tab.label }}</span>
                        <div class="ship-panel__stat-value">
                            {{ tab.value }}<em>{{ tab.unit }}</em>
                        </div>
                    </div>
                </div>

                <!-- 企业数：企业列表（点击行打开企业详情弹窗） -->
                <div v-if="statTab === 'enterprise'" key="enterprise" class="ship-panel__tab-body ship-panel__table">
                    <div class="ship-panel__row ship-panel__row--head">
                        <span v-for="col in enterpriseColumns" :key="col">{{ col }}</span>
                    </div>
                    <div
                        v-for="row in enterpriseRows"
                        :key="row.id || row.name"
                        class="ship-panel__row is-clickable"
                        @click="openEnterprise(row)"
                    >
                        <span class="is-ellipsis">{{ row.name }}</span>
                        <span>{{ row.type }}</span>
                        <span>{{ row.ships }}</span>
                        <span>{{ row.routes }}</span>
                        <span>{{ row.volume }}</span>
                        <span :class="row.status === '停航' ? 'is-stop' : 'is-run'">{{ row.status }}</span>
                    </div>
                    <div v-if="!enterpriseRows.length" class="ship-panel__empty">暂无企业数据</div>
                </div>

                <!-- 客船数：客位构成环图 -->
                <div v-else-if="statTab === 'seats'" key="seats" class="ship-panel__tab-body ship-panel__pie-row">
                    <div class="ship-panel__chart">
                        <Pie3DChart :data="seatTypes" :distance="150" unit="" />
                        <div class="ship-panel__chart-center">
                            <strong>{{ seatTotal }}</strong>
                            <span>客位载个</span>
                        </div>
                    </div>
                    <ul class="ship-panel__legend">
                        <li v-for="item in seatTypes" :key="item.name">
                            <i :style="{ backgroundColor: item.color }" />
                            <span class="ship-panel__legend-name">{{ item.name }}</span>
                            <em>{{ item.text }}</em>
                            <span class="ship-panel__legend-percent">{{ item.percent }}</span>
                        </li>
                    </ul>
                </div>

                <!-- 从业人员：岗位构成 -->
                <div v-else-if="statTab === 'staff'" key="staff" class="ship-panel__tab-body ship-panel__tab-body--flex">
                    <div class="ship-panel__sub-title">从业人员 <b>{{ staffTotal }}</b> 人</div>
                    <div ref="staffChart" class="ship-panel__axis-chart" />
                </div>

                <!-- 航线数：航线统计 + 航线列表 -->
                <div v-else key="routes" class="ship-panel__tab-body ship-panel__tab-body--stack">
                    <div class="ship-panel__summary">
                        <div v-for="item in routeSummary" :key="item.key" class="ship-panel__summary-item">
                            {{ item.label }} <b>{{ item.value }}</b> {{ item.unit }}
                        </div>
                    </div>
                    <div class="ship-panel__table ship-panel__table--routes">
                        <div class="ship-panel__row ship-panel__row--head">
                            <span v-for="col in routeColumns" :key="col">{{ col }}</span>
                        </div>
                        <div v-for="row in routeRows" :key="row.name + row.fromTo" class="ship-panel__row">
                            <span class="is-ellipsis">{{ row.name }}</span>
                            <span>{{ row.type }}</span>
                            <span class="is-ellipsis">{{ row.company }}</span>
                            <span class="is-ellipsis">{{ row.fromTo }}</span>
                            <span>{{ row.mileage }}</span>
                            <span>{{ row.classes }}</span>
                            <span class="is-run">{{ row.status }}</span>
                        </div>
                        <div v-if="!routeRows.length" class="ship-panel__empty">暂无航线数据</div>
                    </div>
                </div>
            </ScreenPanel>

            <ScreenPanel title="客运航线停开情况" fill :grow="0.9" class="ship-panel">
                <!-- 图例放图表正上方，不占标题行 -->
                <div class="ship-panel__legend-inline">
                    <span><i class="is-online" />在线航线数</span>
                    <span><i class="is-stop" />停运航线数</span>
                </div>
                <!-- 3D 立方柱堆叠：在线（绿）+ 停运（红顶段），复用 page-four 公共组件 -->
                <EnterpriseCylinderBar
                    class="ship-panel__axis-chart"
                    :names="routeBars.labels"
                    :series="routeSeries"
                    :max="routeMax"
                    :interval="routeInterval"
                    :show-legend="false"
                    stack
                />
            </ScreenPanel>

            <ScreenPanel title="重点航线运行状态" fill :grow="1.1" class="ship-panel">
                <ul class="ship-panel__key-routes">
                    <li
                        v-for="row in keyRoutes"
                        :key="row.name"
                        :class="{ 'is-stopped': row.status === '停航' }"
                    >
                        <span :class="['ship-panel__tag', row.status === '停航' ? 'is-stop' : 'is-run']">{{ row.status }}</span>
                        <span class="ship-panel__key-name">{{ row.name }}</span>
                        <em>{{ row.classes }}</em>
                    </li>
                    <li v-if="!keyRoutes.length" class="ship-panel__empty">暂无航线状态数据</li>
                </ul>
            </ScreenPanel>
        </template>

        <template v-else>
            <!-- 外围框架（sub 大标题）参考公共自行车-运行分析：ScreenPanel mode="sub" -->
            <ScreenPanel title="流量分析" fill mode="sub" class="ship-panel">
                <!-- 筛选条件单行展示，不放在标题行 -->
                <div class="ship-panel__filters">
                    <ScreenFilterBar>
                        <span class="ship-panel__filter-label">日期</span>
                        <ScreenDatePicker v-model="flowStart" type="date" :clearable="false" :editable="false" class="ship-panel__date" />
                        <span class="ship-panel__date-sep">至</span>
                        <ScreenDatePicker v-model="flowEnd" type="date" :clearable="false" :editable="false" class="ship-panel__date" />
                        <el-button type="primary" size="mini" class="ship-panel__query" @click="fetchFlow">查询</el-button>
                    </ScreenFilterBar>
                </div>
                <div class="ship-panel__toolbar">
                    <OverviewSegmenter v-model="flowUnit" :options="flowUnitOptions" :block="false" variant="flat" />
                    <el-select v-model="flowCompany" size="mini" popper-class="screen-select-dropdown" class="ship-panel__select" @change="fetchFlow">
                        <el-option label="全部公司" value="all" />
                        <el-option v-for="item in companyOptions" :key="item.enterpriseId" :label="item.enterpriseName" :value="item.enterpriseId" />
                    </el-select>
                </div>

                <div class="ship-panel__stats ship-panel__stats--flow">
                    <div
                        v-for="(item, index) in flowStats"
                        :key="item.key"
                        :class="['ship-panel__flow', { 'is-dash': index === 0 }]"
                    >
                        <div class="ship-panel__flow-main">
                            <div class="ship-panel__flow-value">
                                {{ item.value }}<em>{{ item.unit }}</em>
                            </div>
                            <span class="ship-panel__flow-label">{{ item.label }}</span>
                            <span :class="['ship-panel__flow-trend', { 'is-down': !item.up }]">{{ item.trend }}</span>
                        </div>
                        <div class="ship-panel__flow-extra">
                            <span class="ship-panel__flow-extra-item">{{ item.extraLabel }}</span>
                            <span v-if="item.extraValue" class="ship-panel__flow-extra-value">{{ item.extraValue }}</span>
                        </div>
                    </div>
                </div>

                <ScreenModule
                    title="客流量 / 车流量走势"
                    gap="8px"
                    class="ship-panel__module ship-panel__module--trend"
                >
                    <div ref="flowChart" class="ship-panel__axis-chart" />
                </ScreenModule>

                <ScreenModule
                    title="公司客运量占比"
                    gap="8px"
                    class="ship-panel__module ship-panel__module--share"
                >
                    <div class="ship-panel__pie-row">
                        <div class="ship-panel__chart">
                            <Pie3DChart :data="companyPie" :distance="100" unit="" />
                            <div class="ship-panel__chart-center">
                                <strong>{{ companyPieTotal }}</strong>
                                <span>人次</span>
                            </div>
                        </div>
                        <ul class="ship-panel__legend">
                            <li v-for="item in companyPie" :key="item.name">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="ship-panel__legend-name">{{ item.name }}</span>
                                <em>{{ item.text }}</em>
                                <span class="ship-panel__legend-percent">{{ item.percent }}</span>
                            </li>
                        </ul>
                        <div v-if="!companyPie.length" class="ship-panel__empty">暂无公司客运量数据</div>
                    </div>
                </ScreenModule>

                <ScreenModule
                    title="航线客运量 TOP"
                    gap="8px"
                    class="ship-panel__module ship-panel__module--top"
                >
                    <template #extra>
                        <span class="ship-panel__sub-extra">本月</span>
                    </template>
                    <ul class="ship-panel__top">
                        <li v-for="(item, index) in topRoutes" :key="item.name">
                            <span :class="['ship-panel__top-rank', `is-top${index + 1}`]">{{ index + 1 }}</span>
                            <span class="ship-panel__top-name">{{ item.name }}</span>
                            <div class="ship-panel__top-bar">
                                <i :style="{ width: `${topRoutes[0].value ? (item.value / topRoutes[0].value) * 100 : 0}%` }" />
                            </div>
                            <em>{{ item.text }}</em>
                        </li>
                        <li v-if="!topRoutes.length" class="ship-panel__empty">暂无航线客运量数据</li>
                    </ul>
                </ScreenModule>
            </ScreenPanel>
        </template>

        <!-- 企业详情弹窗（企业数列表点击行打开，对照原型企业详情） -->
        <ShipEnterpriseDetailDialog
            :visible.sync="detailVisible"
            :enterprise="detailRow"
        />
    </div>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import OverviewSegmenter from '@/views/screen/pages/page-one/components/ProjectOnline/components/OverviewSegmenter'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import { getShipFlowOverview } from '@/api/screen/travel'
import { loadTopicData, topicState, loadShipEnterpriseDetail } from '../../../../travel/topic'
import ShipEnterpriseDetailDialog from './ShipEnterpriseDetailDialog'

const PIE_COLORS = ['#2D87FF', '#3ED0C0', '#FFAF63', '#9B7BF0', '#4ED6A1', '#FF7A9A', '#F9D45C', '#63A8FF']
const STATUS_LABELS = {
    normal: '正常',
    operating: '开通',
    suspended: '停航',
    stopped: '停航'
}

function fmt(value, unit) {
    if (value === null || value === undefined || value === '') return '-'
    return `${value}${unit || ''}`
}

function num(value) {
    return typeof value === 'number' && isFinite(value) ? value : null
}

function toNumber(value) {
    const v = num(value)
    return v === null ? 0 : v
}

function fmtNumber(value, digits = 2) {
    const v = num(value)
    if (v === null) return '-'
    return v.toLocaleString('zh-CN', { maximumFractionDigits: digits })
}

function today() {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function shiftDays(dateStr, days) {
    const d = new Date(`${dateStr}T00:00:00`)
    d.setDate(d.getDate() + days)
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export default {
    name: 'ShipPanel',
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker, OverviewSegmenter, Pie3DChart, EnterpriseCylinderBar, ShipEnterpriseDetailDialog },
    mixins: [EChartMixin],
    props: {
        side: { type: String, default: 'left' }
    },
    data() {
        const end = today()
        return {
            topicState,
            statTab: 'enterprise',
            flowStart: shiftDays(end, -6),
            flowEnd: end,
            flowUnit: 'day',
            flowCompany: 'all',
            flowOverview: null,
            ranking: [],
            detailVisible: false,
            detailRow: null,
            flowUnitOptions: [
                { value: 'day', label: '日' },
                { value: 'month', label: '月' },
                { value: 'year', label: '年' }
            ],
            enterpriseColumns: ['企业名称', '类型', '船舶数', '航线数', '月客运量', '运营状态'],
            routeColumns: ['航线名称', '类型', '所属企业', '起讫点', '里程', '日班次', '状态']
        }
    },
    computed: {
        capacity() {
            return this.topicState.ship.capacity || {}
        },
        statTabs() {
            const cap = this.capacity
            return [
                { key: 'enterprise', label: '企业数', value: fmt(cap.enterpriseCount), unit: '家' },
                { key: 'seats', label: '客船数', value: fmt(cap.shipCount), unit: '艘' },
                { key: 'staff', label: '从业人员', value: fmt(cap.staff && cap.staff.totalCount), unit: '人' },
                { key: 'routes', label: '航线数', value: fmt(cap.lineCount), unit: '条' }
            ]
        },
        enterpriseRows() {
            const list = this.topicState.ship.enterprises || []
            return list.map((item) => ({
                id: item.enterpriseId,
                name: item.enterpriseName || '-',
                type: item.enterpriseType || '-',
                ships: fmt(item.shipCount),
                routes: fmt(item.lineCount),
                volume: fmt(item.monthPassengerCount),
                status: STATUS_LABELS[item.status] || item.status || '-'
            }))
        },
        seatTypes() {
            const types = this.capacity.shipTypes || []
            return types.map((item, index) => ({
                name: item.shipType || '-',
                value: num(item.count) || 0,
                text: fmt(item.count),
                percent: num(item.share) === null ? '-' : `${Number(item.share).toFixed(1)}%`,
                color: PIE_COLORS[index % PIE_COLORS.length]
            }))
        },
        seatTotal() {
            return fmt(this.capacity.berthTotal)
        },
        staffTotal() {
            const staff = this.capacity.staff || {}
            return fmt(staff.totalCount)
        },
        staffBreakdown() {
            const staff = this.capacity.staff || {}
            const list = staff.breakdown || []
            return {
                labels: list.map((item) => item.category || '-'),
                values: list.map((item) => toNumber(item.count))
            }
        },
        routeSummary() {
            const cap = this.capacity
            return [
                { key: 'total', label: '航线总数', value: fmt(cap.lineCount), unit: '条' },
                { key: 'coastal', label: '沿海', value: fmt(cap.coastalCount), unit: '条' },
                { key: 'inland', label: '内河', value: fmt(cap.inlandCount), unit: '条' }
            ]
        },
        routeRows() {
            const list = this.topicState.ship.routes || []
            return list.map((item) => ({
                name: item.routeName || '-',
                type: item.waterwayType || (item.nightTour ? '夜游' : '-'),
                company: item.enterpriseName || '-',
                fromTo: item.fromTo || '-',
                mileage: num(item.mileageKm) === null ? '-' : `${item.mileageKm}km`,
                classes: fmt(item.todayTrips),
                status: STATUS_LABELS[item.status] || item.status || '-'
            }))
        },
        routeBars() {
            const status = this.topicState.ship.routeStatus || {}
            const days = status.days || []
            return {
                labels: days.map((item) => (item.date || '').slice(5) || item.date || ''),
                online: days.map((item) => toNumber(item.onlineCount)),
                stopped: days.map((item) => toNumber(item.stoppedCount))
            }
        },
        // 停开情况 3D 立方柱：在线（绿）+ 停运（红顶段）堆叠系列
        routeSeries() {
            return [
                { name: '在线航线数', color: '#3ED0C0', topColor: '#7BE3D6', data: this.routeBars.online },
                { name: '停运航线数', color: '#FF6E6E', topColor: '#FF9A9A', data: this.routeBars.stopped }
            ]
        },
        routeMax() {
            const { online, stopped } = this.routeBars
            const totals = online.map((value, index) => value + stopped[index])
            return Math.max(...totals, 1)
        },
        routeInterval() {
            return Math.ceil(this.routeMax / 5)
        },
        keyRoutes() {
            const status = this.topicState.ship.routeStatus || {}
            const routes = status.todayRoutes || []
            return routes.map((item) => ({
                name: item.routeName || '-',
                status: STATUS_LABELS[item.status] || item.status || '-',
                classes: num(item.trips) === null ? '-班' : `${item.trips}班`
            }))
        },
        companyOptions() {
            const list = this.topicState.ship.enterprises || []
            return list.map((item) => ({ enterpriseId: item.enterpriseId, enterpriseName: item.enterpriseName }))
        },
        flowStats() {
            const flow = this.flowOverview || {}
            const passenger = flow.passenger || {}
            const vehicle = flow.vehicle || {}
            const passengerRatio = num(passenger.chainRatio)
            const vehicleRatio = num(vehicle.chainRatio)
            return [
                {
                    key: 'total',
                    label: this.flowStart === this.flowEnd ? '当日客运量' : '区间客运量',
                    value: fmtNumber(passenger.value),
                    unit: passenger.unit || '人次',
                    extraLabel: '年累计',
                    extraValue: num(passenger.cumulativeInYear) === null ? '' : `${fmtNumber(passenger.cumulativeInYear)}${passenger.unit || '人次'}`,
                    trend: passengerRatio === null ? '环比 -' : `环比 ${passengerRatio >= 0 ? '+' : ''}${passengerRatio.toFixed(2)}%`,
                    up: passengerRatio === null ? true : passengerRatio >= 0
                },
                {
                    key: 'water',
                    label: '车运量',
                    value: fmtNumber(vehicle.value),
                    unit: vehicle.unit || '车次',
                    extraLabel: '滚装客船汽车渡运',
                    extraValue: '',
                    trend: vehicleRatio === null ? '环比 -' : `环比 ${vehicleRatio >= 0 ? '+' : ''}${vehicleRatio.toFixed(2)}%`,
                    up: vehicleRatio === null ? true : vehicleRatio >= 0
                }
            ]
        },
        flowTrend() {
            const flow = this.flowOverview || {}
            const trends = flow.trends || []
            return {
                labels: trends.map((item) => item.label),
                passenger: trends.map((item) => toNumber(item.passengerCount)),
                volume: trends.map((item) => toNumber(item.vehicleCount))
            }
        },
        companyPieTotal() {
            const flow = this.flowOverview || {}
            return fmtNumber((flow.passenger || {}).value)
        },
        companyPie() {
            const flow = this.flowOverview || {}
            const shares = flow.companyShares || []
            return shares.map((item, index) => ({
                name: item.enterpriseName || '-',
                value: num(item.passengerCount) || 0,
                text: fmt(item.passengerCount),
                percent: num(item.share) === null ? '-' : `${Number(item.share).toFixed(1)}%`,
                color: PIE_COLORS[index % PIE_COLORS.length]
            }))
        },
        topRoutes() {
            return (this.ranking || []).map((item) => ({
                name: item.routeName || '-',
                value: toNumber(item.passengerCount),
                text: `${fmtNumber(item.passengerCount)} 人次`
            }))
        }
    },
    watch: {
        // 从业人员折线在切到对应卡后才有 ref；离开该卡时释放独立实例，
        // 防止 ECharts 自插入的 canvas 随 v-if 分支复用残留在其他 tab 容器里
        statTab(val) {
            if (val === 'staff') {
                this.$nextTick(() => this.initStaffChart())
            } else if (this._staffChart) {
                this.disposeStaffChart()
            }
        },
        flowUnit() {
            this.fetchFlow()
        }
    },
    beforeDestroy() {
        this.disposeStaffChart()
    },
    mounted() {
        this.init()
    },
    methods: {
        // 企业列表行点击 → 拉取企业详情弹窗（接口失败弹窗内提示）
        openEnterprise(row) {
            if (!row || !row.id) return
            this.detailRow = row
            this.detailVisible = true
        },
        async init() {
            await loadTopicData('ship')
            this.flowOverview = this.topicState.ship.flowOverview
            this.ranking = this.topicState.ship.ranking
            if (this.side === 'right') {
                // 流量走势图创建排进分帧队列（停开情况已换 3D 立方柱组件，图表由组件自管）
                this.initChartScheduled(this.$refs.flowChart, () => this.renderFlowChart())
            }
        },
        async fetchFlow() {
            const params = {
                grain: this.flowUnit,
                dateFrom: this.flowStart,
                dateTo: this.flowEnd
            }
            if (this.flowCompany && this.flowCompany !== 'all') params.enterpriseId = this.flowCompany
            try {
                const res = await getShipFlowOverview(params)
                const data = res && res.data ? res.data : null
                if (data && data.dataState !== 'NO_DATA') {
                    this.flowOverview = data
                } else {
                    this.flowOverview = null
                }
                this.$nextTick(() => this.renderFlowChart())
            } catch (e) {
                this.flowOverview = null
            }
        },
        disposeStaffChart() {
            if (this.$Erd && this._staffResize && this._staffChart) {
                this.$Erd.uninstall(this._staffChart.getDom())
            }
            this._staffResize = null
            if (this._staffChart) {
                this._staffChart.dispose()
                this._staffChart = null
            }
        },
        initStaffChart() {
            const el = this.$refs.staffChart
            if (!el || this._staffChart) return
            this._staffChart = this.$Echarts.init(el, 'purple-light')
            if (this.$Erd) {
                this._staffResize = () => {
                    if (this._staffChart && el.offsetWidth > 0 && el.offsetHeight > 0) this._staffChart.resize()
                }
                this.$Erd.listenTo(el, this._staffResize)
            }
            this.renderStaffChart()
        },
        // 从业人员按岗位构成（接口 staff.breakdown）
        renderStaffChart() {
            if (!this._staffChart) return
            const breakdown = this.staffBreakdown
            this._staffChart.setOption({
                grid: grid({ left: 8, right: 8, top: 16, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(breakdown.labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    { name: '从业人员', type: 'bar', barWidth: 12, data: breakdown.values, itemStyle: { color: '#2D87FF' }}
                ]
            }, true)
        },
        renderFlowChart() {
            if (!this.chart) return
            const trend = this.flowTrend
            const maxRaw = Math.max(...trend.passenger, ...trend.volume, 0)
            const max = maxRaw > 0 ? Math.ceil(maxRaw / 5) * 5 : 10
            const areaStyle = color => ({
                color: {
                    type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                        { offset: 0, color },
                        { offset: 1, color: 'rgba(255, 255, 255, 0)' }
                    ]
                }
            })
            this.chart.setOption({
                legend: {
                    right: 0,
                    top: 0,
                    itemWidth: 14,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { fontSize: 11 },
                    data: ['客流量', '车流量']
                },
                grid: grid({ left: 8, right: 8, top: 26, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(trend.labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ max, interval: max / 5, axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    {
                        name: '客流量',
                        type: 'line',
                        data: trend.passenger,
                        smooth: true,
                        symbol: 'emptyCircle',
                        lineStyle: { width: 2, color: '#2D87FF' },
                        itemStyle: { color: '#2D87FF' },
                        areaStyle: areaStyle('rgba(45, 135, 255, 0.22)')
                    },
                    {
                        name: '车流量',
                        type: 'line',
                        data: trend.volume,
                        smooth: true,
                        symbol: 'emptyCircle',
                        lineStyle: { width: 2, color: '#FFAF63', type: 'dashed' },
                        itemStyle: { color: '#FFAF63' },
                        areaStyle: areaStyle('rgba(255, 175, 99, 0.12)')
                    }
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';

.ship-panel__empty {
    padding: 8px 0;
    color: rgba(180, 214, 255, 0.6);
    font-size: 12px;
    text-align: center;
}
</style>
