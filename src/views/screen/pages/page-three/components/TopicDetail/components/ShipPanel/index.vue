<template>
    <div class="ship-panel-root">
        <!-- 客运船舶专题下钻：side=left 渲染左列三区，side=right 渲染流量分析 -->
        <!-- 左列为独立 ScreenPanel（fill + grow 权重分配列高）；右列保持 sub 大面板 + 内嵌模块 -->
        <template v-if="side === 'left'">
            <ScreenPanel title="基础数据" fill :grow="1.5" class="ship-panel">
                <template #extra>
                    <ScreenFilterBar>
                        <OverviewSegmenter v-model="statPeriod" :options="periodOptions" :block="false" variant="flat" />
                        <ScreenDatePicker v-model="statMonth" type="month" :clearable="false" :editable="false" class="ship-panel__date" />
                    </ScreenFilterBar>
                </template>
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
                <div v-if="statTab === 'enterprise'" key="enterprise" class="ship-panel__tab-body ship-panel__table">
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

                <!-- 从业人员：月度走势折线 -->
                <div v-else-if="statTab === 'staff'" key="staff" class="ship-panel__tab-body ship-panel__tab-body--flex">
                    <div class="ship-panel__sub-title">从业人员 <b>1000</b> 人</div>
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
                                <i :style="{ width: `${(item.value / topRoutes[0].value) * 100}%` }" />
                            </div>
                            <em>{{ item.value }} 万人次</em>
                        </li>
                    </ul>
                </ScreenModule>
            </ScreenPanel>
        </template>
    </div>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import OverviewSegmenter from '@/views/screen/pages/page-one/components/ProjectOnline/components/OverviewSegmenter'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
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
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker, OverviewSegmenter, Pie3DChart, EnterpriseCylinderBar },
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
    computed: {
        // 停开情况 3D 立方柱：在线（绿）+ 停运（红顶段）堆叠系列
        routeSeries() {
            return [
                { name: '在线航线数', color: '#3ED0C0', topColor: '#7BE3D6', data: this.routeBars.online },
                { name: '停运航线数', color: '#FF6E6E', topColor: '#FF9A9A', data: this.routeBars.stopped }
            ]
        },
        // y 轴上限取每日合计最大值，刻度分 5 档（对照设计稿 0-15 / 步长 3）
        routeMax() {
            const { online, stopped } = this.routeBars
            const totals = online.map((value, index) => value + stopped[index])
            return Math.max(...totals, 1)
        },
        routeInterval() {
            return Math.ceil(this.routeMax / 5)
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
        }
    },
    beforeDestroy() {
        this.disposeStaffChart()
    },
    mounted() {
        // 流量走势图创建排进分帧队列（停开情况已换 3D 立方柱组件，图表由组件自管）
        if (this.side === 'right') {
            this.initChartScheduled(this.$refs.flowChart, () => this.renderFlowChart())
        }
    },
    methods: {
        // 离开从业人员分支 / 组件销毁：先卸 resize 监听再销毁实例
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
        // 从业人员折线用独立实例（不走 mixin 的 this.chart，避免与常驻图表互相干扰）
        initStaffChart() {
            const el = this.$refs.staffChart
            if (!el || this._staffChart) return
            this._staffChart = this.$Echarts.init(el, 'purple-light')
            // 面板内图表容器高度随布局变化，挂 resize 监听兜底
            if (this.$Erd) {
                this._staffResize = () => {
                    if (this._staffChart && el.offsetWidth > 0 && el.offsetHeight > 0) this._staffChart.resize()
                }
                this.$Erd.listenTo(el, this._staffResize)
            }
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
