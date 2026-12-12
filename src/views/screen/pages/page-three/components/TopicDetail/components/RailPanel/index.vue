<template>
    <div class="rail-panel-root">
        <template v-if="side === 'left'">
            <ScreenPanel title="基础分析" fill :grow="1" class="rail-panel">
                <div class="rail-panel__stats">
                    <div
                        v-for="tab in baseTabs"
                        :key="tab.key"
                        :class="['rail-panel__stat', { 'is-active': baseTab === tab.key, 'is-static': tab.key === 'company' }]"
                        @click="tab.key !== 'company' && (baseTab = tab.key)"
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
                    <CruiseTaxiAreaChart v-if="companyTrend.values.length" class="rail-panel__axis-chart" name="企业数" :labels="companyTrend.labels" :values="companyTrend.values" />
                    <div v-else class="rail-panel__empty">暂无企业数趋势数据</div>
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
                    <div v-if="trainLineRows.length" class="rail-panel__pie-row">
                        <div class="rail-panel__chart">
                            <Pie3DChart :data="trainPieData" :distance="160" :inner-radius="0.55" unit="km" />
                            <div class="rail-panel__pie-center">
                                <span>线路总长度</span>
                                <strong>{{ trainLineTotal }}<small> km</small></strong>
                            </div>
                        </div>
                        <ul class="rail-panel__legend">
                            <li v-for="item in trainLineRows" :key="item.key">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="rail-panel__legend-name" :title="item.name">{{ item.name }}</span>
                                <em>{{ item.text }}</em>
                                <span class="rail-panel__legend-percent">{{ item.percent }}</span>
                            </li>
                        </ul>
                    </div>
                    <div v-else class="rail-panel__empty">暂无线路里程数据</div>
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
                    <div v-if="metricTab !== 'length'" class="rail-panel__metric-deltas">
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
                            @click="switchStationTab"
                        >站点分析</button>
                    </div>
                </template>

                <!-- 线路分析：线路选择 + 筛选 + 双卡 + 时段分布 + 并站并线 + 客流OD -->
                <div v-if="rightTab === 'line'" key="line" class="rail-panel__right-body">
                    <div class="rail-panel__filters">
                        <ScreenFilterBar>
                            <el-select v-model="lineId" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select--line" @change="onLineChange">
                                <el-option v-for="item in lineOptions" :key="item.routeId" :label="item.lineName" :value="item.routeId" />
                            </el-select>
                        </ScreenFilterBar>
                    </div>
                    <div class="rail-panel__filters">
                        <ScreenFilterBar>
                            <el-select v-model="linePeriod" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill" @change="fetchLineFlow">
                                <el-option v-for="item in periodOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                            <el-select v-model="lineGrain" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill">
                                <el-option v-for="item in grainOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                            <ScreenDatePicker v-model="lineDate" type="date" :clearable="false" :editable="false" class="rail-panel__date rail-panel__date--fill" @change="fetchLineFlow" />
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
                            <div v-if="!interchangeRows.length" class="rail-panel__empty">暂无换乘站点数据</div>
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
                            <div v-if="!odRows.length" class="rail-panel__empty">暂无客流 OD 数据</div>
                        </div>
                    </ScreenModule>
                </div>

                <!-- 站点分析：站点选择 + 筛选 + 三卡 + 人数走势 + 站点接驳效率 -->
                <div v-else key="station" class="rail-panel__right-body">
                    <div class="rail-panel__filters">
                        <ScreenFilterBar>
                            <el-select v-model="stationId" size="mini" filterable popper-class="screen-select-dropdown" class="rail-panel__select--line" placeholder="请选择站点" @change="onStationChange">
                                <el-option v-for="item in stationOptions" :key="item.stationId" :label="item.stationName" :value="item.stationId" />
                            </el-select>
                        </ScreenFilterBar>
                    </div>
                    <div class="rail-panel__filters">
                        <ScreenFilterBar>
                            <el-select v-model="stationPeriod" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill" @change="fetchStationFlow">
                                <el-option v-for="item in periodOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                            <el-select v-model="stationGrain" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill" @change="fetchStationFlow">
                                <el-option v-for="item in grainOptions" :key="item.value" :label="item.label" :value="item.value" />
                            </el-select>
                            <ScreenDatePicker v-model="stationDate" type="date" :clearable="false" :editable="false" class="rail-panel__date rail-panel__date--fill" @change="fetchStationFlow" />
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
                        <CruiseTaxiAreaChart class="rail-panel__axis-chart" name="人数" :labels="stationLabels" :values="stationTrend" :show-label="false" />
                    </ScreenModule>
                    <ScreenModule
                        title="站点接驳效率"
                        gap="8px"
                        class="rail-panel__module rail-panel__module--access"
                    >
                        <template #extra>
                            <ScreenFilterBar>
                                <el-select v-model="accessLine" size="mini" popper-class="screen-select-dropdown" class="rail-panel__mini-select rail-panel__mini-select--line" @change="onAccessLineChange">
                                    <el-option v-for="item in lineOptions" :key="item.routeId" :label="item.lineName" :value="item.routeId" />
                                </el-select>
                                <el-select v-model="accessStation" size="mini" popper-class="screen-select-dropdown" class="rail-panel__mini-select" @change="onAccessStationChange">
                                    <el-option v-for="item in accessStationOptions" :key="item.stationId" :label="item.stationName" :value="item.stationId" />
                                </el-select>
                            </ScreenFilterBar>
                        </template>
                        <!-- 第二行筛选：出口 / 圈选范围 / 站点类型 / 地图圈选（对照 UI 稿） -->
                        <div class="rail-panel__filters">
                            <ScreenFilterBar>
                                <el-select v-model="accessGate" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill" @change="fetchTransferPoints">
                                    <el-option v-for="item in gateOptions" :key="item.value" :label="item.label" :value="item.value" />
                                </el-select>
                                <el-select v-model="accessRange" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill" @change="fetchTransferPoints">
                                    <el-option v-for="item in rangeOptions" :key="item.value" :label="item.label" :value="item.value" />
                                </el-select>
                                <el-select v-model="accessType" size="mini" popper-class="screen-select-dropdown" class="rail-panel__select rail-panel__select--fill" @change="fetchTransferPoints">
                                    <el-option v-for="item in stationTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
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
                            <div v-if="!accessRows.length" class="rail-panel__empty">暂无接驳数据</div>
                        </div>
                    </ScreenModule>
                </div>
            </ScreenPanel>
        </template>
    </div>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import CruiseTaxiAreaChart from '../CruiseTaxiAreaChart'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import { getRailOperation } from '@/api/screen/travel'
import {
    loadRailLineFlow,
    loadRailRouteStops,
    loadRailStationFlow,
    loadRailTransferPoints,
    loadTopicData,
    topicState
} from '../../../../travel/topic'

const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const PIE_COLORS = ['#2D87FF', '#31D0C6', '#FFAF63', '#8C7BFF', '#4ED6A1', '#FF7A9A', '#F9D45C', '#63A8FF']
const POINT_TYPE_LABELS = {
    busStation: '公交站',
    publicBike: '公共自行车',
    sharedBike: '共享单车',
    sharedEBike: '共享电单车'
}

function fmt(value, unit) {
    if (value === null || value === undefined || value === '') return '-'
    return `${value}${unit || ''}`
}

function num(value) {
    return typeof value === 'number' && isFinite(value) ? value : null
}

// 请求拦截器返回整信封，这里统一取 data
function unwrap(res) {
    if (!res || !res.data) return null
    if ((res.meta && res.meta.dataState === 'NO_DATA') || res.data.dataState === 'NO_DATA') return null
    return res.data
}

function pct(value) {
    const v = num(value)
    if (v === null) return '-'
    return `${v > 0 ? '+' : ''}${v.toFixed(2)}%`
}

function today() {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function currentMonth() {
    return today().slice(0, 7)
}

export default {
    name: 'RailPanel',
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker, Pie3DChart, CruiseTaxiAreaChart, EnterpriseCylinderBar },
    props: {
        side: { type: String, default: 'left' }
    },
    data() {
        return {
            MONTH_LABELS,
            topicState,
            baseTab: 'train',
            metricTab: 'volume',
            metricMonth: currentMonth(),
            rightTab: 'line',
            lineId: '',
            lineName: '',
            linePeriod: 'all',
            lineGrain: 'day',
            lineDate: today(),
            periodMode: 'hour',
            stationId: '',
            stationPeriod: 'all',
            stationGrain: 'day',
            stationDate: today(),
            accessLine: '',
            accessStation: '',
            accessGate: '',
            accessRange: 100,
            accessType: '',
            lineFlow: null,
            stationFlow: null,
            transferPoints: null,
            lineStops: [],
            accessStops: [],
            monthSeries: {},
            periodOptions: [
                { label: '全天', value: 'all' },
                { label: '早高峰', value: 'morning' },
                { label: '晚高峰', value: 'evening' }
            ],
            grainOptions: [
                { label: '按日', value: 'day' },
                { label: '按周', value: 'week' },
                { label: '按月', value: 'month' }
            ],
            periodModeOptions: [
                { label: '时段', value: 'hour' },
                { label: '全天', value: 'all' }
            ],
            stationTypeOptions: [
                { label: '全部站点类型', value: '' },
                { label: '公交站', value: 'busStation' },
                { label: '公共自行车', value: 'publicBike' },
                { label: '共享单车', value: 'sharedBike' },
                { label: '共享电单车', value: 'sharedEBike' }
            ],
            rangeOptions: [
                { label: '100米范围', value: 100 },
                { label: '300米范围', value: 300 },
                { label: '500米范围', value: 500 }
            ],
            metricOptions: [
                { label: '客运量', value: 'volume' },
                { label: '客流强度', value: 'intensity' }
                // { label: '线路长度', value: 'length' } // 暂时隐藏，后续可恢复
            ],
            interchangeColumns: ['并站名称', '并站长度(m)', '并站数', '共线公交站'],
            odColumns: ['出发地', '到达地', '客流量(人次)'],
            accessColumns: ['接驳点名称', '类型', '距离(m)', '步行时长(min)']
        }
    },
    computed: {
        capacity() {
            return this.topicState.rail.capacity
        },
        operation() {
            return this.topicState.rail.operation
        },
        lineOptions() {
            const lines = (this.operation && this.operation.length && this.operation.length.lines) || []
            return lines
                .filter((item) => item && item.routeId)
                .map((item) => ({ routeId: item.routeId, lineName: item.lineName || item.routeId }))
        },
        baseTabs() {
            const cap = this.capacity || {}
            return [
                { key: 'company', label: '企业数', value: 1, unit: '家' },
                { key: 'train', label: '列车数', value: fmt(cap.trainCount, ''), unit: '列' },
                { key: 'staff', label: '从业人员', value: fmt(cap.staff && cap.staff.totalCount, ''), unit: '人' },
                { key: 'line', label: '线路条数', value: fmt(cap.lineCount, ''), unit: '条' }
            ]
        },
        companyCards() {
            const cap = this.capacity || {}
            return [
                { key: 'enterprise', label: '运营企业', value: fmt(cap.enterpriseCount, ''), unit: '家', tone: 'blue', icon: 'el-icon-office-building' },
                { key: 'line', label: '运营线路', value: fmt(cap.lineCount, ''), unit: '条', tone: 'cyan', icon: 'el-icon-guide' }
            ]
        },
        // 接口未提供企业数月度趋势，无数据时不渲染图表
        companyTrend() {
            return { labels: [], values: [] }
        },
        trainCards() {
            const cap = this.capacity || {}
            return [
                { key: 'train', label: '列车数', value: fmt(cap.trainCount, ''), unit: '列', tone: 'blue', icon: 'el-icon-s-cooperation' },
                { key: 'vehicle', label: '车辆数', value: fmt(cap.vehicleCount, ''), unit: '辆', tone: 'blue', icon: 'el-icon-truck' }
            ]
        },
        trainLineRows() {
            const lines = (this.operation && this.operation.length && this.operation.length.lines) || []
            const rows = lines.filter(item => num(item.lengthKm) !== null && item.lengthKm >= 0)
            const total = rows.reduce((sum, item) => sum + item.lengthKm, 0)
            return rows.map((item, index) => ({
                key: item.routeId || `${item.lineName}-${index}`,
                name: item.lineName || item.routeId || '-',
                value: item.lengthKm,
                color: PIE_COLORS[index % PIE_COLORS.length],
                text: `${item.lengthKm} km`,
                percent: total ? `${(item.lengthKm / total * 100).toFixed(1)}%` : '-'
            }))
        },
        trainPieData() {
            return this.trainLineRows.map(({ name, value, color }) => ({ name, value, color }))
        },
        trainLineTotal() {
            return Number(this.trainLineRows.reduce((sum, item) => sum + item.value, 0).toFixed(2))
        },
        staffCards() {
            const staff = (this.capacity && this.capacity.staff) || {}
            return [
                { key: 'driver', label: '驾驶员', value: fmt(staff.driverCount), unit: '人', tone: 'blue', icon: 'el-icon-user' },
                { key: 'other', label: '其他人员', value: fmt(staff.otherCount), unit: '人', tone: 'blue', icon: 'el-icon-user-solid' }
            ]
        },
        staffTrend() {
            const trend = (this.capacity && this.capacity.staff && this.capacity.staff.trend) || []
            return {
                labels: trend.map((item) => (item.month || '').slice(5) || item.month || ''),
                values: trend.map((item) => num(item.totalCount))
            }
        },
        lineCards() {
            const cap = this.capacity || {}
            return [
                { key: 'station', label: '车站数', value: fmt(cap.stationCount), unit: '座', tone: 'blue', icon: 'el-icon-place' },
                { key: 'transfer', label: '换乘站数', value: fmt(cap.transferStationCount), unit: '座', tone: 'cyan', icon: 'el-icon-refresh' },
                { key: 'length', label: '线路总长度', value: fmt(cap.totalLengthKm), unit: 'km', tone: 'blue', icon: 'el-icon-guide' },
                { key: 'coefficient', label: '换乘系数', value: fmt(cap.transferCoefficient), unit: '', tone: 'cyan', icon: 'el-icon-share' },
                { key: 'density', label: '站点密度', value: fmt(cap.stationDensity), unit: '座/km', tone: 'blue', icon: 'el-icon-data-analysis' },
                { key: 'network', label: '线网密度', value: fmt(cap.networkDensity), unit: 'km/km²', tone: 'cyan', icon: 'el-icon-map-location' }
            ]
        },
        // 运行指标：当月大卡 + 全年 12 个月柱线（按月拉取 operation 汇总，缓存按年）
        metricView() {
            const op = this.operation || {}
            const month = (op.month || this.metricMonth || '').slice(0, 7)
            const year = month.slice(0, 4)
            const series = this.monthSeries[year] || {}
            const metric = (this.metricTab === 'volume' ? op.passengerVolume : op[this.metricTab]) || {}
            const pick = (index, tab) => {
                const key = `${year}-${String(index + 1).padStart(2, '0')}`
                const row = series[key]
                return row && row[tab] ? num(tab === 'length' ? row[tab].totalLengthKm : row[tab].value) : null
            }
            const pickRatio = (index, tab) => {
                const key = `${year}-${String(index + 1).padStart(2, '0')}`
                const row = series[key]
                return row && row[tab] ? num(row[tab].chainRatio) : null
            }
            const bar = MONTH_LABELS.map((_, index) => pick(index, this.metricTab))
            const line = MONTH_LABELS.map((_, index) => pickRatio(index, this.metricTab))
            return {
                label: metric.name || { volume: '客运量', intensity: '客流强度', length: '线路长度' }[this.metricTab],
                value: fmt(this.metricTab === 'length' ? metric.totalLengthKm : metric.value),
                unit: metric.unit || (this.metricTab === 'length' ? 'km' : ''),
                mom: pct(metric.chainRatio),
                yoy: pct(metric.yearOnYear),
                momUp: num(metric.chainRatio) === null ? true : metric.chainRatio >= 0,
                yoyUp: num(metric.yearOnYear) === null ? true : metric.yearOnYear >= 0,
                barName: { volume: '客运量', intensity: '客流强度', length: '线路长度' }[this.metricTab],
                lineName: '环比(%)',
                bar,
                line
            }
        },
        metricBars() {
            const view = this.metricView
            return [{ name: view.barName, color: '#2D87FF', topColor: '#5A9DFF', data: view.bar }]
        },
        metricLine() {
            const view = this.metricView
            return { name: view.lineName, color: '#FFAF63', data: view.line }
        },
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
        lineStats() {
            const flow = this.lineFlow || {}
            return [
                { key: 'volume', label: '客运量', value: fmt(flow.passengerVolume), unit: '人次' },
                { key: 'departures', label: '班次', value: fmt(flow.departures), unit: '班' }
            ]
        },
        hourLabels() {
            const points = (this.lineFlow && this.lineFlow.points) || []
            if (points.length) return points.map((item) => item.label || `${item.hour}时`)
            const stationPoints = (this.stationFlow && this.stationFlow.points) || []
            return stationPoints.map((item) => item.label)
        },
        linePeriodTrend() {
            const points = (this.lineFlow && this.lineFlow.points) || []
            return points.map((item) => num(item.passengerCount) || 0)
        },
        stationLabels() {
            const points = (this.stationFlow && this.stationFlow.points) || []
            return points.map((item) => item.label)
        },
        stationTrend() {
            const points = (this.stationFlow && this.stationFlow.points) || []
            return points.map((item) => num(item.totalCount) || 0)
        },
        interchangeRows() {
            const list = this.topicState.rail.transferStations || []
            return list.map((item) => ({
                name: item.stationName || '-',
                height: fmt(item.transferLengthM),
                count: fmt(item.lineCount),
                station: item.busStationName || '-'
            }))
        },
        odRows() {
            const list = this.topicState.rail.od || []
            return list.map((item) => ({
                from: item.originRegionName || '-',
                to: item.destRegionName || '-',
                value: fmt(item.passengerCount)
            }))
        },
        stationOptions() {
            return this.lineStops.map((item) => ({ stationId: item.stationId, stationName: item.stationName || item.stationId }))
        },
        accessStationOptions() {
            return this.accessStops.map((item) => ({ stationId: item.stationId, stationName: item.stationName || item.stationId }))
        },
        stationStats() {
            const flow = this.stationFlow || {}
            const transfer = num(flow.totalCount) !== null && num(flow.totalInCount) !== null && num(flow.totalOutCount) !== null
                ? Math.max(flow.totalCount - flow.totalInCount - flow.totalOutCount, 0)
                : null
            return [
                { key: 'in', label: '进站人数', value: fmt(flow.totalInCount), unit: '人次', tone: 'blue' },
                { key: 'out', label: '出站人数', value: fmt(flow.totalOutCount), unit: '人次', tone: 'cyan' },
                { key: 'total', label: '换乘客运量', value: fmt(transfer), unit: '人次', tone: 'orange' }
            ]
        },
        accessCards() {
            const summary = (this.transferPoints && this.transferPoints.summary) || {}
            return [
                { key: 'bus', label: '公交站', value: fmt(summary.busStationCount), unit: '个', tone: 'blue', icon: 'el-icon-bus' },
                { key: 'bike', label: '公共自行车', value: fmt(summary.publicBikeCount), unit: '个', tone: 'cyan', icon: 'el-icon-bicycle' },
                { key: 'shared', label: '共享单车', value: fmt(summary.sharedBikeCount), unit: '辆', tone: 'blue', icon: 'el-icon-bicycle' },
                { key: 'ebike', label: '共享电单车', value: fmt(summary.sharedEBikeCount), unit: '辆', tone: 'cyan', icon: 'el-icon-bicycle' }
            ]
        },
        gateOptions() {
            const points = (this.transferPoints && this.transferPoints.points) || []
            const names = Array.from(new Set(points.map((item) => item.exitName).filter(Boolean)))
            return [{ label: '全部出口', value: '' }].concat(names.map((name) => ({ label: name, value: name })))
        },
        accessRows() {
            const points = (this.transferPoints && this.transferPoints.points) || []
            return points.map((item) => ({
                name: item.pointName || '-',
                type: POINT_TYPE_LABELS[item.pointType] || item.pointType || '-',
                distance: fmt(item.distanceM),
                time: fmt(item.walkMinutes)
            }))
        }
    },
    watch: {
        metricMonth() {
            this.loadOperation()
            this.loadMonthSeries()
        }
    },
    mounted() {
        this.init()
    },
    methods: {
        async init() {
            await loadTopicData('rail')
            const month = this.operation && this.operation.month ? String(this.operation.month).slice(0, 7) : ''
            if (month) {
                this.metricMonth = month
            }
            this.pickDefaultLine()
            this.loadMonthSeries()
        },
        async loadOperation() {
            const params = this.metricMonth ? { month: this.metricMonth } : {}
            const res = unwrap(await this.safeGet(() => getRailOperation(params)))
            if (res) this.$set(this.topicState.rail, 'operation', res)
            this.pickDefaultLine()
        },
        // 按月补齐 12 个月，用于柱线图；同一自然年只拉一次
        async loadMonthSeries() {
            const year = (this.metricMonth || currentMonth()).slice(0, 4)
            if (!year || this.monthSeries[year]) return
            const months = MONTH_LABELS.map((_, index) => `${year}-${String(index + 1).padStart(2, '0')}`)
            const rows = await Promise.all(months.map((month) => this.safeGet(() => getRailOperation({ month }))))
            const series = {}
            rows.forEach((raw) => {
                const res = unwrap(raw)
                if (!res || !res.month) return
                const key = String(res.month).slice(0, 7)
                series[key] = {
                    volume: res.passengerVolume || null,
                    intensity: res.intensity || null,
                    length: res.length || null
                }
            })
            this.$set(this.monthSeries, year, series)
        },
        async safeGet(request) {
            try {
                return await request()
            } catch (e) {
                return null
            }
        },
        pickDefaultLine() {
            if (this.lineId || !this.lineOptions.length) return
            this.lineId = this.lineOptions[0].routeId
            this.lineName = this.lineOptions[0].lineName
            this.fetchLineFlow()
            this.fetchLineStops()
        },
        onLineChange(routeId) {
            const hit = this.lineOptions.find((item) => item.routeId === routeId)
            this.lineName = hit ? hit.lineName : ''
            this.fetchLineFlow()
            this.fetchLineStops()
        },
        async fetchLineFlow() {
            if (!this.lineId) return
            const params = { period: this.linePeriod }
            if (this.lineDate) params.date = this.lineDate
            this.lineFlow = await loadRailLineFlow(this.lineId, params)
        },
        async fetchLineStops() {
            if (!this.lineId) return
            this.lineStops = await loadRailRouteStops(this.lineId)
            if (!this.stationId && this.lineStops.length) {
                this.stationId = this.lineStops[0].stationId
                this.fetchStationFlow()
                this.fetchTransferPoints()
            }
        },
        switchStationTab() {
            this.rightTab = 'station'
            if (!this.accessLine) {
                this.accessLine = this.lineId
                this.accessStops = this.lineStops
                if (this.lineStops.length) {
                    this.accessStation = this.lineStops[0].stationId
                }
            }
            if (!this.stationId) {
                this.stationId = this.accessStation || (this.lineStops[0] && this.lineStops[0].stationId) || ''
            }
            this.fetchStationFlow()
            this.fetchTransferPoints()
        },
        onStationChange(stationId) {
            this.stationId = stationId
            this.fetchStationFlow()
        },
        async fetchStationFlow() {
            if (!this.stationId) return
            const params = { period: this.stationPeriod, grain: this.stationGrain }
            if (this.stationDate) params.date = this.stationDate
            this.stationFlow = await loadRailStationFlow(this.stationId, params)
        },
        async onAccessLineChange(routeId) {
            this.accessStops = await loadRailRouteStops(routeId)
            this.accessStation = this.accessStops.length ? this.accessStops[0].stationId : ''
            this.fetchTransferPoints()
        },
        onAccessStationChange(stationId) {
            this.accessStation = stationId
            this.fetchTransferPoints()
        },
        async fetchTransferPoints() {
            if (!this.accessStation) return
            const params = { rangeM: this.accessRange }
            if (this.accessGate) params.exitName = this.accessGate
            if (this.accessType) params.pointType = this.accessType
            let res = await loadRailTransferPoints(this.accessStation, params)
            // 后端白名单暂未放行 rangeM/exitName/pointType 时，退回不带筛选的请求，避免整块空掉
            if (!res && Object.keys(params).length > 1) {
                res = await loadRailTransferPoints(this.accessStation, {})
            }
            this.transferPoints = res
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';

.rail-panel__empty {
    padding: 8px 0;
    color: rgba(180, 214, 255, 0.6);
    font-size: 12px;
    text-align: center;
}
</style>
