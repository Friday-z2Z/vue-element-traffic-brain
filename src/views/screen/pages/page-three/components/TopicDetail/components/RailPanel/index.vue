<template>
    <div class="rail-panel-root">
        <template v-if="side === 'left'">
            <ScreenPanel title="基础分析" fill :grow="1" class="rail-panel">
                <template #extra>
                    <ScreenFilterBar>
                        <ScreenDatePicker v-model="baseMonth" type="month" :clearable="false" :editable="false" class="rail-panel__date" />
                    </ScreenFilterBar>
                </template>
                <div class="rail-panel__stats">
                    <div
                        v-for="tab in baseTabs"
                        :key="tab.key"
                        :class="['rail-panel__stat', { 'is-active': baseTab === tab.key }]"
                        @click="baseTab = tab.key"
                    >
                        <span class="rail-panel__stat-label">{{ tab.label }}</span>
                        <div class="rail-panel__stat-value">
                            {{ tab.value }}<em>{{ tab.unit }}</em>
                        </div>
                    </div>
                </div>

                <div v-if="baseTab === 'company'" key="company" class="rail-panel__tab-body rail-panel__tab-body--flex">
                    <div class="rail-panel__duo">
                        <div v-for="card in companyCards" :key="card.key" :class="['rail-panel__duo-card', `is-${card.tone}`]">
                            <span :class="['rail-panel__duo-icon', `is-${card.tone}`]"><i :class="card.icon" /></span>
                            <div class="rail-panel__duo-body">
                                <span class="rail-panel__duo-label">{{ card.label }}</span>
                                <div class="rail-panel__duo-value">
                                    {{ card.value }}<em>{{ card.unit }}</em>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div ref="companyChart" class="rail-panel__axis-chart" />
                </div>

                <!-- 列车数：双统计卡横排 + 3D 环图（左）与线路图例（右，对照 UI 稿） -->
                <div v-else-if="baseTab === 'train'" key="train" class="rail-panel__tab-body rail-panel__tab-body--flex">
                    <div class="rail-panel__duo rail-panel__duo--train">
                        <div v-for="card in trainCards" :key="card.key" :class="['rail-panel__duo-card', `is-${card.tone}`]">
                            <span :class="['rail-panel__duo-icon', `is-${card.tone}`]"><i :class="card.icon" /></span>
                            <div class="rail-panel__duo-body">
                                <span class="rail-panel__duo-label">{{ card.label }}</span>
                                <div class="rail-panel__duo-value">
                                    {{ card.value }}<em>{{ card.unit }}</em>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="rail-panel__pie-row">
                        <div class="rail-panel__chart">
                            <Pie3DChart :data="trainPieData" :distance="160" :inner-radius="0.55" unit="" />
                        </div>
                        <ul class="rail-panel__legend">
                            <li v-for="item in trainLineRows" :key="item.name">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="rail-panel__legend-name">{{ item.name }}</span>
                                <em>{{ item.text }}</em>
                                <span class="rail-panel__legend-percent">{{ item.percent }}</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div v-else-if="baseTab === 'staff'" key="staff" class="rail-panel__tab-body rail-panel__tab-body--flex">
                    <div class="rail-panel__duo">
                        <div v-for="card in staffCards" :key="card.key" :class="['rail-panel__duo-card', `is-${card.tone}`]">
                            <span :class="['rail-panel__duo-icon', `is-${card.tone}`]"><i :class="card.icon" /></span>
                            <div class="rail-panel__duo-body">
                                <span class="rail-panel__duo-label">{{ card.label }}</span>
                                <div class="rail-panel__duo-value">
                                    {{ card.value }}<em>{{ card.unit }}</em>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div ref="staffChart" class="rail-panel__axis-chart" />
                </div>

                <!-- 线路条数：六卡网格 -->
                <div v-else key="line" class="rail-panel__tab-body rail-panel__grid">
                    <div v-for="card in lineCards" :key="card.key" class="rail-panel__grid-card">
                        <span :class="['rail-panel__grid-icon', `is-${card.tone}`]"><i :class="card.icon" /></span>
                        <div class="rail-panel__grid-body">
                            <span class="rail-panel__grid-label">{{ card.label }}</span>
                            <div class="rail-panel__grid-value">
                                {{ card.value }}<em v-if="card.unit">{{ card.unit }}</em>
                            </div>
                        </div>
                    </div>
                </div>
            </ScreenPanel>

            <!-- 运行指标分析：三页签 + 大卡 + 柱线图 -->
            <ScreenPanel title="运行指标分析" fill class="rail-panel">
                <template #extra>
                    <ScreenFilterBar>
                        <ScreenDatePicker v-model="metricMonth" type="month" :clearable="false" :editable="false" class="rail-panel__date" />
                    </ScreenFilterBar>
                </template>
                <div class="rail-panel__metric-tabs">
                    <button
                        v-for="tab in metricOptions"
                        :key="tab.value"
                        :class="['rail-panel__metric-tab', { 'is-active': metricTab === tab.value }]"
                        type="button"
                        @click="metricTab = tab.value"
                    >{{ tab.label }}</button>
                </div>
                <div class="rail-panel__metric-stat">
                    <span class="rail-panel__metric-icon"><i class="el-icon-data-line" /></span>
                    <div class="rail-panel__metric-main">
                        <span class="rail-panel__metric-label">{{ metricView.label }}</span>
                        <div class="rail-panel__metric-value">
                            {{ metricView.value }}<em>{{ metricView.unit }}</em>
                        </div>
                    </div>
                    <div class="rail-panel__metric-deltas">
                        <span :class="{ 'is-down': !metricView.momUp }">环比 <b>{{ metricView.mom }}</b></span>
                        <span :class="{ 'is-down': !metricView.yoyUp }">同比 <b>{{ metricView.yoy }}</b></span>
                    </div>
                </div>
                <div ref="metricChart" class="rail-panel__axis-chart rail-panel__axis-chart--metric" />
            </ScreenPanel>
        </template>

        <template v-else>
            <ScreenPanel fill class="rail-panel">
                <!-- 线路分析 / 站点分析 双页签（大胶囊按钮） -->
                <template #toolbar>
                    <div class="rail-panel__mode-tabs">
                        <button
                            type="button"
                            :class="['rail-panel__mode-tab', { 'is-active': rightTab === 'line' }]"
                            @click="rightTab = 'line'"
                        >线路分析</button>
                        <button
                            type="button"
                            :class="['rail-panel__mode-tab', { 'is-active': rightTab === 'station' }]"
                            @click="rightTab = 'station'"
                        >站点分析</button>
                    </div>
                </template>

                <!-- 线路分析：线路选择 + 筛选 + 双卡 + 时段分布 + 并站并线 + 客流OD -->
                <div v-if="rightTab === 'line'" key="line" class="rail-panel__right-body">
                    <div class="rail-panel__filters">
                        <ScreenFilterBar>
                            <el-select v-model="lineName" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select--line">
                                <el-option v-for="item in lineOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </ScreenFilterBar>
                    </div>
                    <div class="rail-panel__filters">
                        <ScreenFilterBar>
                            <el-select v-model="linePeriod" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill">
                                <el-option v-for="item in periodOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                            <el-select v-model="lineDay" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill">
                                <el-option v-for="item in dayOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                            <ScreenDatePicker v-model="lineDate" type="date" :clearable="false" :editable="false" class="rail-panel__date rail-panel__date--fill" />
                        </ScreenFilterBar>
                    </div>
                    <div class="rail-panel__stats--line">
                        <div v-for="item in lineStats" :key="item.key" class="rail-panel__big-card is-blue">
                            <span class="rail-panel__big-value">{{ item.value }}<em>{{ item.unit }}</em></span>
                            <span class="rail-panel__big-label">{{ item.label }}</span>
                        </div>
                    </div>
                    <ScreenModule
                        title="线路客流时段分布"
                        gap="8px"
                        class="rail-panel__module rail-panel__module--trend"
                    >
                        <template #extra>
                            <el-select v-model="periodMode" size="mini" popper-class="screen-select-dropdown" class="rail-panel__mini-select">
                                <el-option v-for="item in periodModeOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                        </template>
                        <div ref="linePeriodChart" class="rail-panel__axis-chart" />
                    </ScreenModule>
                    <ScreenModule
                        title="并站并线分析"
                        gap="8px"
                        class="rail-panel__module rail-panel__module--table"
                    >
                        <div class="rail-panel__table rail-panel__table--interchange">
                            <div class="rail-panel__row rail-panel__row--head">
                                <span v-for="col in interchangeColumns" :key="col">{{ col }}</span>
                            </div>
                            <div v-for="row in interchangeRows" :key="row.name" class="rail-panel__row">
                                <span class="is-ellipsis">{{ row.name }}</span>
                                <span>{{ row.height }}</span>
                                <span>{{ row.count }}</span>
                                <span class="is-ellipsis">{{ row.station }}</span>
                            </div>
                        </div>
                    </ScreenModule>
                    <ScreenModule
                        title="客流OD"
                        gap="8px"
                        class="rail-panel__module rail-panel__module--table"
                    >
                        <div class="rail-panel__table rail-panel__table--od">
                            <div class="rail-panel__row rail-panel__row--head">
                                <span v-for="col in odColumns" :key="col">{{ col }}</span>
                            </div>
                            <div v-for="row in odRows" :key="row.from + row.to + row.value" class="rail-panel__row">
                                <span>{{ row.from }}</span>
                                <span class="is-red">{{ row.to }}</span>
                                <span>{{ row.value }}</span>
                            </div>
                        </div>
                    </ScreenModule>
                </div>

                <!-- 站点分析：站点搜索 + 筛选 + 三卡 + 人数走势 + 站点接驳效率 -->
                <div v-else key="station" class="rail-panel__right-body">
                    <div class="rail-panel__filters">
                        <ScreenFilterBar>
                            <span class="rail-panel__station-label">XXX站</span>
                            <el-input v-model="stationName" size="mini" placeholder="请输入站点名称" class="rail-panel__input" />
                        </ScreenFilterBar>
                    </div>
                    <div class="rail-panel__filters">
                        <ScreenFilterBar>
                            <el-select v-model="stationPeriod" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill">
                                <el-option v-for="item in periodOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                            <el-select v-model="stationDay" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill">
                                <el-option v-for="item in dayOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                            <ScreenDatePicker v-model="stationDate" type="date" :clearable="false" :editable="false" class="rail-panel__date rail-panel__date--fill" />
                        </ScreenFilterBar>
                    </div>
                    <div class="rail-panel__stats--station">
                        <div v-for="item in stationStats" :key="item.key" :class="['rail-panel__big-card', `is-${item.tone}`]">
                            <span class="rail-panel__big-value">{{ item.value }}<em>{{ item.unit }}</em></span>
                            <span class="rail-panel__big-label">{{ item.label }}</span>
                        </div>
                    </div>
                    <ScreenModule
                        title="人数"
                        gap="8px"
                        class="rail-panel__module rail-panel__module--trend"
                    >
                        <div ref="stationChart" class="rail-panel__axis-chart" />
                    </ScreenModule>
                    <ScreenModule
                        title="站点接驳效率"
                        gap="8px"
                        class="rail-panel__module rail-panel__module--access"
                    >
                        <template #extra>
                            <ScreenFilterBar>
                                <el-select v-model="accessLine" size="mini" popper-class="screen-select-dropdown" class="rail-panel__mini-select rail-panel__mini-select--line">
                                    <el-option v-for="item in lineOptions" :key="item" :label="item" :value="item" />
                                </el-select>
                                <el-select v-model="accessStation" size="mini" popper-class="screen-select-dropdown" class="rail-panel__mini-select">
                                    <el-option label="XXX站" value="xxx" />
                                </el-select>
                            </ScreenFilterBar>
                        </template>
                        <!-- 第二行筛选：C口 / 圈选范围 / 站点类型 / 地图圈选（对照 UI 稿） -->
                        <div class="rail-panel__filters">
                            <ScreenFilterBar>
                                <el-select v-model="accessGate" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill">
                                    <el-option v-for="item in gateOptions" :key="item" :label="item" :value="item" />
                                </el-select>
                                <el-select v-model="accessRange" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill">
                                    <el-option v-for="item in rangeOptions" :key="item" :label="item" :value="item" />
                                </el-select>
                                <el-select v-model="accessType" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill">
                                    <el-option v-for="item in stationTypeOptions" :key="item" :label="item" :value="item" />
                                </el-select>
                                <button type="button" class="rail-panel__map-pick">地图圈选</button>
                            </ScreenFilterBar>
                        </div>
                        <div class="rail-panel__access-cards">
                            <div v-for="card in accessCards" :key="card.key" class="rail-panel__access-card">
                                <span :class="['rail-panel__access-icon', `is-${card.tone}`]"><i :class="card.icon" /></span>
                                <div class="rail-panel__access-body">
                                    <span class="rail-panel__access-label">{{ card.label }}</span>
                                    <div class="rail-panel__access-value">
                                        {{ card.value }}<em>{{ card.unit }}</em>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="rail-panel__table rail-panel__table--access">
                            <div class="rail-panel__row rail-panel__row--head">
                                <span v-for="col in accessColumns" :key="col">{{ col }}</span>
                            </div>
                            <div v-for="row in accessRows" :key="row.name + row.distance" class="rail-panel__row">
                                <span class="is-ellipsis">{{ row.name }}</span>
                                <span class="is-ellipsis">{{ row.type }}</span>
                                <span>{{ row.distance }}</span>
                                <span>{{ row.time }}</span>
                            </div>
                        </div>
                    </ScreenModule>
                </div>
            </ScreenPanel>
        </template>
    </div>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import {
    baseTabs,
    companyCards,
    companyTrend,
    trainCards,
    trainLineRows,
    staffCards,
    staffTrend,
    lineCards,
    metricOptions,
    metricViews,
    MONTH_LABELS,
    lineOptions,
    periodOptions,
    dayOptions,
    hourLabels,
    periodModeOptions,
    stationTypeOptions,
    lineStats,
    linePeriodTrend,
    interchangeColumns,
    interchangeRows,
    odColumns,
    odRows,
    stationStats,
    stationTrend,
    accessCards,
    gateOptions,
    rangeOptions,
    accessColumns,
    accessRows
} from './data'

const LINE_COLOR = '#2D87FF'
const LINE_TINT = 'rgba(45, 135, 255, 0.14)'
const METRIC_LINE_COLOR = '#FFAF63'
const METRIC_LINE_TINT = 'rgba(255, 175, 99, 0.16)'

export default {
    name: 'RailPanel',
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker, Pie3DChart },
    mixins: [EChartMixin],
    props: {
        side: { type: String, default: 'left' }
    },
    data() {
        return {
            baseTabs,
            companyCards,
            companyTrend,
            trainCards,
            trainLineRows,
            staffCards,
            staffTrend,
            lineCards,
            metricOptions,
            metricViews,
            lineOptions,
            periodOptions,
            dayOptions,
            hourLabels,
            periodModeOptions,
            stationTypeOptions,
            lineStats,
            linePeriodTrend,
            interchangeColumns,
            interchangeRows,
            odColumns,
            odRows,
            stationStats,
            stationTrend,
            accessCards,
            gateOptions,
            rangeOptions,
            accessColumns,
            accessRows,
            baseTab: 'company',
            baseMonth: '2026-09',
            metricTab: 'volume',
            metricMonth: '2026-09',
            rightTab: 'line',
            lineName: '1号线',
            linePeriod: 'month',
            lineDay: 'all',
            lineDate: '2026-09-30',
            periodMode: 'hour',
            stationName: '',
            stationPeriod: 'month',
            stationDay: 'all',
            stationDate: '2026-09-30',
            accessLine: '1号线',
            accessStation: 'xxx',
            accessGate: 'C口',
            accessRange: '1000范围',
            accessType: '全部站点类型'
        }
    },
    computed: {
        metricView() {
            return this.metricViews[this.metricTab] || this.metricViews.volume
        },
        // 列车数分支 3D 环图数据（复用工程在线 3D 饼组件）
        trainPieData() {
            return trainLineRows.map(({ name, value, color }) => ({ name, value, color }))
        }
    },
    watch: {
        // 基础分析分支图表均为独立实例：切走即销毁、切回重建（防止 v-if 分支复用残留 canvas）
        baseTab(val) {
            ['company', 'staff'].forEach(key => {
                if (key !== val) this.disposeOwnChart(key)
            })
            this.$nextTick(() => this.initBranchChart(val))
        },
        // 右列双页签同理：切换时销毁离场图表、初始化进场图表
        rightTab(val) {
            if (val === 'line') {
                this.disposeOwnChart('stationFlow')
                this.$nextTick(() => this.initOwnChart(this.$refs.linePeriodChart, 'linePeriod', () => this.renderHourChart('linePeriod')))
            } else {
                this.disposeOwnChart('linePeriod')
                this.$nextTick(() => this.initOwnChart(this.$refs.stationChart, 'stationFlow', () => this.renderHourChart('stationFlow')))
            }
        },
        metricTab() {
            this.renderMetricChart()
        }
    },
    beforeDestroy() {
        ['company', 'staff', 'metric', 'linePeriod', 'stationFlow'].forEach(key => this.disposeOwnChart(key))
    },
    mounted() {
        this.$nextTick(() => {
            if (this.side === 'left') {
                this.initOwnChart(this.$refs.metricChart, 'metric', () => this.renderMetricChart())
                this.initBranchChart(this.baseTab)
            } else {
                this.initOwnChart(this.$refs.linePeriodChart, 'linePeriod', () => this.renderHourChart('linePeriod'))
            }
        })
    },
    activated() {
        // keep-alive 恢复时同步独立实例尺寸（mixin 的 activated 只处理 this.chart）
        this.$nextTick(() => {
            ['company', 'staff', 'metric', 'linePeriod', 'stationFlow'].forEach(key => {
                if (this[`_${key}`]) this[`_${key}`].resize()
            })
        })
    },
    methods: {
        // 为单个容器维护独立图表实例并自行挂 resize 监听；容器暂无尺寸时分帧等待
        initOwnChart(el, key, render) {
            if (!el || this[`_${key}`]) return
            let tries = 0
            const tick = () => {
                if (this._destroyed) return
                if ((el.clientWidth <= 0 || el.clientHeight <= 0) && ++tries <= 30) {
                    this[`_${key}Raf`] = requestAnimationFrame(tick)
                    return
                }
                this[`_${key}Raf`] = null
                this[`_${key}`] = this.$Echarts.init(el, 'purple-light')
                if (this.$Erd) {
                    this[`_${key}Resize`] = () => {
                        const chart = this[`_${key}`]
                        if (chart && el.offsetWidth > 0 && el.offsetHeight > 0) chart.resize()
                    }
                    this.$Erd.listenTo(el, this[`_${key}Resize`])
                }
                if (typeof render === 'function') render()
            }
            this[`_${key}Raf`] = requestAnimationFrame(tick)
        },
        disposeOwnChart(key) {
            if (this[`_${key}Raf`]) cancelAnimationFrame(this[`_${key}Raf`])
            this[`_${key}Raf`] = null
            const chart = this[`_${key}`]
            if (chart) {
                if (this.$Erd && this[`_${key}Resize`]) this.$Erd.uninstall(chart.getDom())
                chart.dispose()
            }
            this[`_${key}`] = null
            this[`_${key}Resize`] = null
        },
        // 基础分析当前分支图表初始化（company/staff 走势折线；列车数分支用 Pie3DChart 自绘）
        initBranchChart(key) {
            if (key === 'company' || key === 'staff') {
                this.initOwnChart(this.$refs[`${key}Chart`], key, () => this.renderTrendChart(key))
            }
        },
        // 企业数 / 从业人员：月度走势折线（带淡蓝面积）
        renderTrendChart(key) {
            const chart = this[`_${key}`]
            if (!chart) return
            const trend = key === 'company' ? companyTrend : staffTrend
            chart.setOption({
                grid: grid({ left: 8, right: 8, top: 16, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(trend.labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    {
                        name: '数量',
                        type: 'line',
                        data: trend.values,
                        smooth: true,
                        symbol: 'emptyCircle',
                        lineStyle: { width: 2, color: LINE_COLOR },
                        itemStyle: { color: LINE_COLOR },
                        areaStyle: { color: LINE_TINT }
                    }
                ]
            }, true)
        },
        // 运行指标分析：柱（指标值）+ 线（环比增速，带淡橙面积）
        renderMetricChart() {
            if (!this._metric) return
            const view = this.metricView
            this._metric.setOption({
                legend: {
                    right: 0,
                    top: 0,
                    itemWidth: 14,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { fontSize: 11 },
                    data: [view.barName, view.lineName]
                },
                grid: grid({ left: 8, right: 8, top: 26, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(MONTH_LABELS, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    {
                        name: view.barName,
                        type: 'bar',
                        barWidth: 10,
                        data: view.bar,
                        itemStyle: { color: LINE_COLOR }
                    },
                    {
                        name: view.lineName,
                        type: 'line',
                        smooth: true,
                        symbol: 'emptyCircle',
                        data: view.line,
                        lineStyle: { width: 2, color: METRIC_LINE_COLOR },
                        itemStyle: { color: METRIC_LINE_COLOR },
                        areaStyle: { color: METRIC_LINE_TINT }
                    }
                ]
            }, true)
        },
        // 线路客流时段分布 / 站点人数走势：时段面积折线
        renderHourChart(key) {
            const chart = this[`_${key}`]
            if (!chart) return
            const values = key === 'linePeriod' ? linePeriodTrend : stationTrend
            chart.setOption({
                grid: grid({ left: 8, right: 8, top: 16, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(hourLabels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    {
                        name: key === 'linePeriod' ? '客流量' : '人数',
                        type: 'line',
                        data: values,
                        smooth: true,
                        symbol: 'emptyCircle',
                        lineStyle: { width: 2, color: LINE_COLOR },
                        itemStyle: { color: LINE_COLOR },
                        areaStyle: {
                            color: {
                                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                                colorStops: [
                                    { offset: 0, color: 'rgba(45, 135, 255, 0.25)' },
                                    { offset: 1, color: 'rgba(45, 135, 255, 0.02)' }
                                ]
                            }
                        }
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
