<template>
    <div class="ship-panel-root">
        <!-- 客运船舶专题下钻：side=left 渲染左列三区，side=right 渲染流量分析 -->
        <template v-if="side === 'left'">
            <ScreenPanel title="基础数据" auto-height>
                <template #extra>
                    <ScreenFilterBar>
                        <OverviewSegmenter v-model="statPeriod" :options="periodOptions" :block="false" variant="flat" />
                        <ScreenDatePicker v-model="statMonth" type="month" :clearable="false" :editable="false" class="ship-panel__date" />
                    </ScreenFilterBar>
                </template>
                <div class="ship-panel">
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

                    <!-- 企业数：企业列表 -->
                    <div v-if="statTab === 'enterprise'" key="enterprise" class="ship-panel__table">
                        <div class="ship-panel__row ship-panel__row--head">
                            <span v-for="col in enterpriseColumns" :key="col">{{ col }}</span>
                        </div>
                        <div v-for="row in enterpriseRows" :key="row.name" class="ship-panel__row">
                            <span class="is-ellipsis">{{ row.name }}</span>
                            <span>{{ row.type }}</span>
                            <span>{{ row.ships }}</span>
                            <span>{{ row.routes }}</span>
                            <span>{{ row.volume }}</span>
                            <span :class="row.status === '停航' ? 'is-stop' : 'is-run'">{{ row.status }}</span>
                        </div>
                    </div>

                    <!-- 客船数：客位构成环图 -->
                    <div v-else-if="statTab === 'seats'" key="seats" class="ship-panel ship-panel--pie">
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

                    <!-- 从业人员：月度走势折线 -->
                    <div v-else-if="statTab === 'staff'" key="staff" class="ship-panel">
                        <div class="ship-panel__sub-title">从业人员 <b>1000</b> 人</div>
                        <div ref="staffChart" class="ship-panel__axis-chart" />
                    </div>

                    <!-- 航线数：航线统计 + 航线列表 -->
                    <div v-else key="routes" class="ship-panel">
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
                        </div>
                    </div>
                </div>
            </ScreenPanel>

            <ScreenPanel title="客运航线停开情况" auto-height>
                <div class="ship-panel">
                    <!-- 图例放图表正上方，不占标题行 -->
                    <div class="ship-panel__legend-inline">
                        <span><i class="is-online" />在线航线数</span>
                        <span><i class="is-stop" />停运航线数</span>
                    </div>
                    <div ref="routeChart" class="ship-panel__axis-chart" />
                </div>
            </ScreenPanel>

            <ScreenPanel title="重点航线运行状态" auto-height>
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
                </ul>
            </ScreenPanel>
        </template>

        <template v-else>
            <ScreenPanel title="流量分析" fill>
                <div class="ship-panel">
                    <!-- 筛选条件单行展示，不放在标题行 -->
                    <div class="ship-panel__filters">
                        <ScreenFilterBar>
                            <ScreenDatePicker v-model="flowStart" type="date" :clearable="false" :editable="false" class="ship-panel__date" />
                            <span class="ship-panel__date-sep">至</span>
                            <ScreenDatePicker v-model="flowEnd" type="date" :clearable="false" :editable="false" class="ship-panel__date" />
                            <el-button type="primary" size="mini" class="ship-panel__query">查询</el-button>
                        </ScreenFilterBar>
                    </div>
                    <div class="ship-panel__toolbar">
                        <OverviewSegmenter v-model="flowUnit" :options="flowUnitOptions" :block="false" variant="flat" />
                        <el-select v-model="flowCompany" size="mini" popper-class="screen-select-dropdown" class="ship-panel__select">
                            <el-option label="全部公司" value="all" />
                        </el-select>
                    </div>

                    <div class="ship-panel__stats ship-panel__stats--flow">
                        <div v-for="item in flowStats" :key="item.key" class="ship-panel__flow">
                            <div class="ship-panel__flow-main">
                                <span class="ship-panel__flow-label">{{ item.label }}</span>
                                <div class="ship-panel__flow-value">
                                    {{ item.value }}<em>{{ item.unit }}</em>
                                </div>
                            </div>
                            <div class="ship-panel__flow-extra">
                                <span class="ship-panel__flow-extra-item">{{ item.extraLabel }} {{ item.extraValue }}</span>
                                <span :class="['ship-panel__flow-trend', { 'is-down': !item.up }]">{{ item.trend }}</span>
                            </div>
                        </div>
                    </div>

                    <div class="ship-panel__sub-title"><i />客流量 / 车流量走势</div>
                    <div ref="flowChart" class="ship-panel__axis-chart ship-panel__axis-chart--sm" />

                    <div class="ship-panel__sub-title"><i />公司客运量占比</div>
                    <div class="ship-panel ship-panel--pie">
                        <div class="ship-panel__chart">
                            <Pie3DChart :data="companyPie" :distance="150" unit="" />
                            <div class="ship-panel__chart-center">
                                <strong>{{ companyPieTotal }}</strong>
                                <span>万人次</span>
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
                    </div>

                    <div class="ship-panel__sub-title"><i />航线客运量 TOP <span class="ship-panel__sub-extra">本月</span></div>
                    <ul class="ship-panel__top">
                        <li v-for="(item, index) in topRoutes" :key="item.name">
                            <span :class="['ship-panel__top-rank', `is-top${index + 1}`]">{{ index + 1 }}</span>
                            <span class="ship-panel__top-name">{{ item.name }}</span>
                            <div class="ship-panel__top-bar">
                                <i :style="{ width: `${(item.value / topRoutes[0].value) * 100}%` }" />
                            </div>
                            <em>{{ item.value }} 万人次</em>
                        </li>
                    </ul>
                </div>
            </ScreenPanel>
        </template>
    </div>
</template>

<script>
import { ScreenPanel, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import OverviewSegmenter from '@/views/screen/pages/page-one/components/ProjectOnline/components/OverviewSegmenter'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import {
    statTabs,
    enterpriseColumns,
    enterpriseRows,
    seatTotal,
    seatTypes,
    staffTrend,
    routeSummary,
    routeColumns,
    routeRows,
    routeBars,
    keyRoutes,
    flowStats,
    flowTrend,
    companyPieTotal,
    companyPie,
    topRoutes
} from './data'

export default {
    name: 'ShipPanel',
    components: { ScreenPanel, ScreenFilterBar, ScreenDatePicker, OverviewSegmenter, Pie3DChart },
    mixins: [EChartMixin],
    props: {
        side: { type: String, default: 'left' }
    },
    data() {
        return {
            statTabs,
            enterpriseColumns,
            enterpriseRows,
            seatTotal,
            seatTypes,
            staffTrend,
            routeSummary,
            routeColumns,
            routeRows,
            routeBars,
            keyRoutes,
            flowStats,
            flowTrend,
            companyPieTotal,
            companyPie,
            topRoutes,
            statTab: 'enterprise',
            statPeriod: 'month',
            statMonth: '2026-07',
            flowStart: '2026-09-24',
            flowEnd: '2026-09-30',
            flowUnit: 'day',
            flowCompany: 'all',
            periodOptions: [
                { value: 'month', label: '月度' },
                { value: 'year', label: '年度' }
            ],
            flowUnitOptions: [
                { value: 'day', label: '日' },
                { value: 'month', label: '月' },
                { value: 'year', label: '年' }
            ]
        }
    },
    watch: {
        // 从业人员折线在切到对应卡后才有 ref；离开该卡时释放独立实例，
        // 防止 ECharts 自插入的 canvas 随 v-if 分支复用残留在其他 tab 容器里
        statTab(val) {
            if (val === 'staff') {
                this.$nextTick(() => this.initStaffChart())
            } else if (this._staffChart) {
                this._staffChart.dispose()
                this._staffChart = null
            }
        }
    },
    beforeDestroy() {
        if (this._staffChart) {
            this._staffChart.dispose()
            this._staffChart = null
        }
    },
    mounted() {
        // 图表创建排进分帧队列：面板挂载时多个图表逐帧出现，不挤在同一帧。
        // 必须按 side 分支初始化：另一侧的 ref 不存在，initChart 返回 null 后
        // render 仍会执行，把本侧已初始化的 this.chart 二次 setOption 成另一侧的图
        if (this.side === 'left') {
            this.initChartScheduled(this.$refs.routeChart, () => this.renderRouteChart())
        } else {
            this.initChartScheduled(this.$refs.flowChart, () => this.renderFlowChart())
        }
    },
    methods: {
        // 从业人员折线用独立实例（不走 mixin 的 this.chart，避免与常驻图表互相干扰）
        initStaffChart() {
            const el = this.$refs.staffChart
            if (!el || this._staffChart) return
            this._staffChart = this.$Echarts.init(el, 'purple-light')
            this.renderStaffChart()
        },
        // 从业人员月度走势
        renderStaffChart() {
            if (!this._staffChart) return
            this._staffChart.setOption({
                grid: grid({ left: 8, right: 8, top: 16, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(staffTrend.labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    { name: '从业人员', type: 'line', data: staffTrend.values, smooth: true, symbol: 'emptyCircle', lineStyle: { width: 2, color: '#2D87FF' }, itemStyle: { color: '#2D87FF' }, areaStyle: { color: 'rgba(45, 135, 255, 0.12)' }}
                ]
            }, true)
        },
        // 客运航线停开情况：伪 3D 堆叠柱——绿柱（在线）+ 顶部红段（停运），共用公共 bar3d 工具
        renderRouteChart() {
            if (!this.chart) return
            this.chart.setOption({
                grid: grid({ left: 8, right: 8, top: 16, bottom: 0, containLabel: true }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(routeBars.labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    bar3DSeries({ name: '在线航线数', data: routeBars.online, color: '#3ED0C0', barWidth: 16 }),
                    bar3DSeries({ name: '停运航线数', data: routeBars.stopped, color: '#FF6E6E', base: routeBars.online, barWidth: 16 })
                ]
            }, true)
        },
        // 客流量 / 车流量走势：legend 右上；客流量蓝实线带淡蓝渐变背景，车流量橙虚线（按 UI 稿）
        renderFlowChart() {
            if (!this.chart) return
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
                xAxis: categoryAxis(flowTrend.labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ max: 2, interval: 0.5, axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    {
                        name: '客流量',
                        type: 'line',
                        data: flowTrend.passenger,
                        smooth: true,
                        symbol: 'emptyCircle',
                        lineStyle: { width: 2, color: '#2D87FF' },
                        itemStyle: { color: '#2D87FF' },
                        areaStyle: areaStyle('rgba(45, 135, 255, 0.22)')
                    },
                    {
                        name: '车流量',
                        type: 'line',
                        data: flowTrend.volume,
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
</style>
