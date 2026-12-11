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
                    <CruiseTaxiAreaChart class="rail-panel__axis-chart" name="企业数" :labels="companyTrend.labels" :values="companyTrend.values" />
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
                    <CruiseTaxiAreaChart class="rail-panel__axis-chart" name="从业人员" :labels="staffTrend.labels" :values="staffTrend.values" />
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
                <EnterpriseCylinderBar
                    class="rail-panel__axis-chart--metric"
                    :names="MONTH_LABELS"
                    :series="metricBars"
                    :line="metricLine"
                    :max="metricMax"
                    :min="metricMin"
                    :interval="metricInterval"
                />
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
                        <CruiseTaxiAreaChart class="rail-panel__axis-chart" name="客流量" :labels="hourLabels" :values="linePeriodTrend" :show-label="false" />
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
                        <CruiseTaxiAreaChart class="rail-panel__axis-chart" name="人数" :labels="hourLabels" :values="stationTrend" :show-label="false" />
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
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import CruiseTaxiAreaChart from '../CruiseTaxiAreaChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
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

export default {
    name: 'RailPanel',
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker, Pie3DChart, CruiseTaxiAreaChart, EnterpriseCylinderBar },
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
        // 运行指标 3D 立方柱（复用 EnterpriseCylinderBar）+ 环比增速叠加折线
        metricBars() {
            const view = this.metricView
            return [{ name: view.barName, color: '#2D87FF', topColor: '#5A9DFF', data: view.bar }]
        },
        metricLine() {
            const view = this.metricView
            return { name: view.lineName, color: '#FFAF63', data: view.line }
        },
        // 柱与增速折线共用数值轴：按 4 段向上取整，含负值时下限对齐到整数刻度
        metricInterval() {
            const view = this.metricView
            const maxRaw = Math.max(...view.bar, ...view.line, 0)
            const minRaw = Math.min(...view.line, 0)
            return Math.max(Math.ceil((maxRaw - minRaw) / 4), 1)
        },
        metricMax() {
            const view = this.metricView
            return Math.ceil(Math.max(...view.bar, ...view.line, 0) / this.metricInterval) * this.metricInterval
        },
        metricMin() {
            const view = this.metricView
            return Math.floor(Math.min(...view.line, 0) / this.metricInterval) * this.metricInterval
        },
        // 列车数分支 3D 环图数据（复用工程在线 3D 饼组件）
        trainPieData() {
            return trainLineRows.map(({ name, value, color }) => ({ name, value, color }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
