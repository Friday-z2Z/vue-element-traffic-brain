<template>
    <div class="coach-panel-root">
        <template v-if="side === 'left'">
            <ScreenPanel title="运力规模总览" fill :grow="1.15" class="coach-panel">
                <template #extra>
                    <ScreenFilterBar>
                        <OverviewSegmenter v-model="capacityPeriod" :options="periodOptions" :block="false" variant="flat" />
                        <ScreenDatePicker v-model="capacityMonth" type="month" :clearable="false" :editable="false" class="coach-panel__date" />
                    </ScreenFilterBar>
                </template>
                <div class="coach-panel__overview">
                    <div v-for="item in capacityBigStats" :key="item.key" class="coach-panel__overview-item" @click="openCoachList(item.key)">
                        <span class="coach-panel__overview-icon">
                            <img :src="item.icon" alt="">
                        </span>
                        <span class="coach-panel__overview-value">{{ item.value }}<em>{{ item.unit }}</em></span>
                        <span class="coach-panel__overview-label">{{ item.label }}</span>
                    </div>
                </div>
                <!-- 班车 / 包车组行：彩色标签块 + 居中统计列 -->
                <div v-for="card in coachCards" :key="card.key" class="coach-panel__group">
                    <div :class="['coach-panel__group-label', `is-${card.tone}`]" @click="openCoachList('company', coachMode(card.key))">
                        <i :class="card.icon" />
                        <span>{{ card.name }}</span>
                    </div>
                    <div class="coach-panel__group-stats">
                        <div v-for="item in card.items" :key="item.label" class="coach-panel__stat" @click="openCoachList(statDimension(item.label), coachMode(card.key))">
                            <span class="coach-panel__stat-label">{{ item.label }}</span>
                            <span :class="['coach-panel__stat-value', `is-${card.tone}`]">{{ item.value }}<em>{{ item.unit }}</em></span>
                        </div>
                    </div>
                </div>
            </ScreenPanel>

            <ScreenPanel title="安全码分析" fill class="coach-panel">
                <template #extra>
                    <OverviewSegmenter
                        v-model="safetyTarget"
                        :options="targetOptions"
                        :block="false"
                        variant="flat"
                    />
                </template>
                <OverviewSegmenter
                    v-model="safetyType"
                    :options="typeOptions"
                    :block="false"
                    variant="flat"
                    class="coach-panel__safety-type"
                />
                <div class="coach-panel__pie-row">
                    <div class="coach-panel__chart">
                        <Pie3DChart :data="safetyTypes" :distance="105" unit="" />
                        <div class="coach-panel__chart-center">
                            <strong>{{ safetyRate }}</strong>
                            <span>{{ safetyRateLabel }}</span>
                        </div>
                    </div>
                    <ul class="coach-panel__legend">
                        <li v-for="item in safetyTypes" :key="item.name">
                            <i :style="{ backgroundColor: item.color }" />
                            <span class="coach-panel__legend-name">{{ item.name }}</span>
                            <em>{{ item.value }}</em>
                            <span class="coach-panel__legend-percent">{{ item.percent }}</span>
                        </li>
                    </ul>
                </div>
            </ScreenPanel>

            <ScreenPanel title="区县市运力分析" fill :grow="1.1" class="coach-panel">
                <template #extra>
                    <ScreenFilterBar>
                        <el-select v-model="districtTarget" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="车辆数" value="vehicle" />
                            <el-option label="趟次数" value="trip" />
                        </el-select>
                        <i class="el-icon-info coach-panel__info" />
                    </ScreenFilterBar>
                </template>
                <div class="coach-panel__legend-inline">
                    <span><i class="is-bus" />班车</span>
                    <span><i class="is-charter" />包车</span>
                </div>
                <!-- 原型为带轨道背景的分段进度条，用 HTML 堆叠条实现而非 ECharts -->
                <ul class="coach-panel__district">
                    <li v-for="row in districtRows" :key="row.name">
                        <span class="coach-panel__district-name">{{ row.name }}</span>
                        <div class="coach-panel__district-track">
                            <i class="is-bus" :style="{ width: row.busWidth }" />
                            <i class="is-charter" :style="{ width: row.charterWidth }" />
                        </div>
                        <em class="coach-panel__district-total">{{ row.total }}</em>
                    </li>
                </ul>
            </ScreenPanel>
        </template>

        <template v-else>
            <ScreenPanel title="线路分析" fill class="coach-panel">
                <template #extra>
                    <ScreenFilterBar>
                        <el-select v-model="linePeriod" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="近7天" value="week" />
                            <el-option label="近30天" value="month" />
                        </el-select>
                        <el-select v-model="lineCompany" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="所有企业" value="all" />
                        </el-select>
                        <el-select v-model="lineWeight" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="全部权重" value="all" />
                        </el-select>
                    </ScreenFilterBar>
                </template>
                <div class="coach-panel__line-stats">
                    <div
                        v-for="item in lineStats"
                        :key="item.key"
                        :class="['coach-panel__line-stat', `is-${item.tone}`]"
                        @click="openLineList(item.key)"
                    >
                        <div class="coach-panel__line-stat-icon">
                            <i :class="item.icon" />
                        </div>
                        <div class="coach-panel__line-stat-body">
                            <span class="coach-panel__line-stat-label">{{ item.label }}</span>
                            <div class="coach-panel__line-stat-value">
                                {{ item.value }}<em>{{ item.unit }}</em>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- 复用 page-four 公共伪 3D 立方柱组件（参考共享单车专题写法），外包 ScreenModule 模块壳 -->
                <ScreenModule title="备案趟次按里程分布" gap="8px" fill class="coach-panel__mileage-module">
                    <EnterpriseCylinderBar
                        class="coach-panel__axis-chart"
                        :names="mileageBars.labels"
                        :series="mileageSeries"
                        :max="400"
                        :interval="100"
                        :show-legend="false"
                        show-label
                    />
                </ScreenModule>
            </ScreenPanel>

            <ScreenPanel title="两客车预警分析" fill :grow="0.9" class="coach-panel">
                <template #extra>
                    <ScreenFilterBar>
                        <OverviewSegmenter
                            v-model="warningType"
                            :options="typeOptions"
                            :block="false"
                            variant="flat"
                        />
                        <el-select v-model="warningPeriod" size="mini" popper-class="screen-select-dropdown" class="coach-panel__select">
                            <el-option label="近7天" value="week" />
                            <el-option label="近30天" value="month" />
                        </el-select>
                    </ScreenFilterBar>
                </template>
                <div class="coach-panel__pie-row">
                    <div class="coach-panel__chart">
                        <Pie3DChart :data="coachWarningTypes" :distance="120" unit="" @click="openWarningList" />
                        <div class="coach-panel__chart-center">
                            <strong>{{ coachWarningTotal }}</strong>
                            <span>预警事件</span>
                        </div>
                    </div>
                    <el-scrollbar class="coach-panel__legend-scroll" wrap-class="scrollbar-wrapper">
                        <ul class="coach-panel__legend">
                            <li v-for="item in coachWarningTypes" :key="item.name" @click="openWarningList(item)">
                                <i :style="{ backgroundColor: item.color }" />
                                <span class="coach-panel__legend-name">{{ item.name }}</span>
                                <em>{{ item.value }}</em>
                            </li>
                        </ul>
                    </el-scrollbar>
                </div>
            </ScreenPanel>

            <ScreenPanel title="客运量与应急提醒" fill :grow="1.3" class="coach-panel">
                <div class="coach-panel__stats coach-panel__stats--volume">
                    <div
                        v-for="item in volumeStats"
                        :key="item.key"
                        :class="['coach-panel__volume', { 'is-red': item.red }]"
                    >
                        <span class="coach-panel__volume-label">{{ item.label }}</span>
                        <div class="coach-panel__volume-value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                        <span :class="['coach-panel__volume-trend', { 'is-down': !item.up }]">{{ item.trend }}</span>
                    </div>
                </div>
                <div ref="volumeChart" class="coach-panel__axis-chart" />
                <div class="coach-panel__map-run">
                    <el-checkbox
                        v-model="mapSelectEnabled"
                        class="coach-panel__map-checkbox"
                        @click.native.stop
                        @change="onMapSelectToggle"
                    >
                        地图框选运行车辆
                    </el-checkbox>
                    <p class="coach-panel__map-hint">根据后台识别到区域内近5分钟内在运营的车辆，可一键生成封控预警与营运合规工单</p>
                </div>
            </ScreenPanel>
        </template>

        <CoachListDialog
            :visible.sync="listVisible"
            :dimension="listQuery.dimension"
            :mode="listQuery.mode"
            :mode-name="listQuery.modeName"
            @detail="openCoachDetail"
        />
        <CoachDetailDialog
            :visible.sync="detailVisible"
            :record="detailRow"
            :dimension="detailQuery.dimension"
            :mode="detailQuery.mode"
        />
        <WarningEventDialog
            :visible.sync="warningVisible"
            :query="warningQuery"
            :records="warningRecords"
            show-detail
        />
        <CoachBoxSelectDialog
            :visible.sync="boxVisible"
            :records="boxRecords"
            :bounds="boxBounds"
            @notify="onBoxNotify"
            @export="onBoxExport"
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
import {
    capacityBigStats as capacityStatsShape,
    coachCards as coachCardShape,
    safetyTypes as safetyTypeShape,
    districtBars as districtShape,
    lineStats as lineStatShape,
    mileageBars as mileageShape,
    coachWarningTypes as warningShape,
    volumeStats as volumeStatShape,
    volumeTrend as volumeTrendShape
} from './data'
import { mapService } from '@/utils/map'
import { coachVehiclePoints, coachVehiclesInBounds, display, distributionOf, isCoachRunning, listOf, loadTopicData, numeric, topicState } from '../../../../travel/topic'
import CoachListDialog from '../../../../dialogs/CoachListDialog'
import CoachDetailDialog from '../../../../dialogs/CoachDetailDialog'
import WarningEventDialog from '../../../../dialogs/WarningEventDialog'
import CoachBoxSelectDialog from '../../../../dialogs/CoachBoxSelectDialog'

const CODE_COLOR = {
    blue: '#22C4A3',
    green: '#22C4A3',
    yellow: '#FFAF63',
    orange: '#F5A623',
    red: '#EF4F6D'
}
const CODE_LABEL = { blue: '绿码', green: '绿码', yellow: '黄码', orange: '橙码', red: '红码' }

function findRow(rows, values) {
    const keys = values.filter(value => value !== undefined && value !== null && value !== '').map(value => String(value).toLowerCase())
    return (rows || []).find(row => [row.lineType, row.name, row.label, row.code, row.regionCode, row.regionName, row.district]
        .some(value => keys.indexOf(String(value || '').toLowerCase()) >= 0))
}

function rowValue(row, fields, fallback = '-') {
    if (!row) return fallback
    for (let index = 0; index < fields.length; index++) {
        if (row[fields[index]] !== undefined && row[fields[index]] !== null && row[fields[index]] !== '') {
            return display(row[fields[index]])
        }
    }
    return fallback
}

function sumField(rows, field) {
    return (rows || []).reduce((sum, row) => sum + numeric(row[field]), 0)
}

export default {
    name: 'CoachPanel',
    components: { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker, OverviewSegmenter, Pie3DChart, EnterpriseCylinderBar, CoachListDialog, CoachDetailDialog, WarningEventDialog, CoachBoxSelectDialog },
    mixins: [EChartMixin],
    props: {
        side: { type: String, default: 'left' }
    },
    data() {
        return {
            capacityPeriod: 'month',
            capacityMonth: '2026-07',
            safetyTarget: 'driver',
            safetyType: 'bus',
            districtTarget: 'vehicle',
            linePeriod: 'week',
            lineCompany: 'all',
            lineWeight: 'all',
            warningType: 'bus',
            warningPeriod: 'week',
            periodOptions: [
                { value: 'month', label: '月度' },
                { value: 'year', label: '年度' }
            ],
            targetOptions: [
                { value: 'driver', label: '驾驶员' },
                { value: 'vehicle', label: '车辆' },
                { value: 'company', label: '企业' }
            ],
            typeOptions: [
                { value: 'bus', label: '班车' },
                { value: 'charter', label: '包车' }
            ],
            listVisible: false,
            listQuery: { dimension: 'company', mode: 'all', modeName: '' },
            detailVisible: false,
            detailRow: null,
            detailQuery: { dimension: 'company', mode: 'all' },
            warningVisible: false,
            warningQuery: {},
            mapSelectEnabled: false,
            boxVisible: false,
            boxRecords: [],
            boxBounds: null
        }
    },
    computed: {
        coachData() {
            return topicState.coach
        },
        hasBoxSelectVehicles() {
            return coachVehiclePoints().some(isCoachRunning)
        },
        warningRecords() {
            return listOf(this.coachData.reminders, 'details').map(row => {
                const type = rowValue(row, ['warningType', 'type', 'title', 'name'])
                return {
                    ...row,
                    plate: rowValue(row, ['plateNo', 'vehicleNo', 'plate', 'name']),
                    company: rowValue(row, ['enterpriseName', 'companyName', 'company']),
                    district: rowValue(row, ['districtName', 'regionName', 'district']),
                    type,
                    warningType: type,
                    time: rowValue(row, ['warningTime', 'time', 'createTime']),
                    status: rowValue(row, ['status', 'handleStatus']),
                    description: rowValue(row, ['description', 'content', 'warningContent'])
                }
            })
        },
        capacityBigStats() {
            const data = this.coachData.overview || {}
            const fields = {
                staff: ['practitionerCount', 'staffCount'],
                vehicles: ['vehicleCount'],
                company: ['enterpriseCount', 'companyCount']
            }
            return capacityStatsShape.map(item => ({ ...item, value: display(data[fields[item.key][0]]) }))
        },
        coachCards() {
            const distribution = distributionOf(this.coachData.overview, 'lineType')
            return coachCardShape.map(card => {
                const row = findRow(distribution, [card.key === 'bus' ? 'scheduled' : 'charter', card.key, card.name])
                return {
                    ...card,
                    items: card.items.map(item => ({
                        ...item,
                        value: rowValue(row, item.label.indexOf('从业人员') >= 0
                            ? ['practitionerCount', 'staffCount']
                            : item.label.indexOf('车辆') >= 0
                                ? ['vehicleCount']
                                : item.label.indexOf('公司') >= 0
                                    ? ['enterpriseCount', 'companyCount']
                                    : ['routeCount', 'filingTrips', 'serviceTrips', 'count', 'value'])
                    }))
                }
            })
        },
        safetyRateLabel() {
            return '绿码率'
        },
        safetyRate() {
            const rate = this.coachData.safetyOverview && this.coachData.safetyOverview.blueRate
            return rate === null || rate === undefined ? '-' : `${numeric(rate)}%`
        },
        safetyTypes() {
            const distribution = distributionOf(this.coachData.safetyOverview, 'code')
            if (!distribution.length) {
                return safetyTypeShape.map(item => ({ ...item, value: 0, percent: '0%' }))
            }
            const total = distribution.reduce((sum, row) => sum + numeric(row.count !== undefined ? row.count : row.value), 0) || 1
            return distribution.map((row, index) => {
                const code = row.code || row.safetyCode || row.name
                const value = numeric(row.count !== undefined ? row.count : row.value)
                return {
                    name: CODE_LABEL[code] || row.name || code,
                    value,
                    percent: `${((value / total) * 100).toFixed(1)}%`,
                    color: CODE_COLOR[code] || safetyTypeShape[index % safetyTypeShape.length].color
                }
            })
        },
        districtBars() {
            const distribution = distributionOf(this.coachData.overview, 'regionCode')
            const districts = districtShape.districts.map(name => {
                const row = findRow(distribution, [name])
                return {
                    scheduled: numeric(row && (row.scheduledCount !== undefined ? row.scheduledCount : row.busCount !== undefined ? row.busCount : row.count)),
                    charter: numeric(row && (row.charterCount !== undefined ? row.charterCount : row.count))
                }
            })
            return {
                districts: districtShape.districts,
                bus: districts.map(item => item.scheduled),
                charter: districts.map(item => item.charter),
                totals: districts.map(item => item.scheduled + item.charter)
            }
        },
        lineStats() {
            const lines = this.coachData.lines || []
            const charter = lines.filter(row => ['charter', '包车', '旅游包车'].indexOf(row.lineType || row.type) >= 0)
            const scheduled = lines.filter(row => ['scheduled', 'bus', '班车', '班线客运'].indexOf(row.lineType || row.type) >= 0)
            return lineStatShape.map(item => ({
                ...item,
                value: display(item.key === 'charter'
                    ? sumField(charter, 'filingTrips')
                    : sumField(scheduled, 'serviceTrips'))
            }))
        },
        mileageBars() {
            return { ...mileageShape, values: mileageShape.values.map(() => 0) }
        },
        coachWarningTotal() {
            const reminders = this.coachData.reminders || {}
            const overview = reminders.overview || {}
            return overview.pendingCount !== undefined
                ? numeric(overview.pendingCount)
                : listOf(reminders, 'details').length
        },
        coachWarningTypes() {
            const details = listOf(this.coachData.reminders, 'details')
            if (!details.length) return warningShape.map(item => ({ ...item, value: 0 }))
            const groups = {}
            details.forEach(row => {
                const name = row.warningType || row.type || row.title || row.name || '其他预警'
                groups[name] = (groups[name] || 0) + 1
            })
            return Object.keys(groups).map((name, index) => ({
                name,
                value: groups[name],
                color: warningShape[index % warningShape.length].color
            }))
        },
        volumeStats() {
            const data = this.coachData.passengerOverview || {}
            return volumeStatShape.map(item => ({
                ...item,
                value: item.key === 'yearTotal' ? display(data.passengerVolume) : '0',
                trend: '-'
            }))
        },
        volumeTrend() {
            const trend = (this.coachData.passengerOverview || {}).trend
            const rows = Array.isArray(trend) ? trend : listOf(trend, 'list')
            if (!rows.length) {
                return { labels: volumeTrendShape.labels, bus: volumeTrendShape.bus.map(() => 0), charter: volumeTrendShape.charter.map(() => 0) }
            }
            return {
                labels: rows.map(row => row.label || row.period || row.month || ''),
                bus: rows.map(row => numeric(row.passengerVolume !== undefined ? row.passengerVolume : row.value)),
                charter: rows.map(() => 0)
            }
        },
        volumeAxis() {
            const values = [...this.volumeTrend.bus, ...this.volumeTrend.charter].map(value => numeric(value))
            const max = Math.max(2, ...values)
            const interval = Math.max(0.5, Number((max / 4).toFixed(2)))
            return { max: Number((interval * Math.ceil(max / interval)).toFixed(2)), interval }
        },
        // 区县市运力堆叠条：按合计最大值归一分段宽度
        districtRows() {
            const { districts, bus, charter, totals } = this.districtBars
            const max = Math.max(...totals, 1)
            return districts.map((name, index) => ({
                name,
                busWidth: `${((bus[index] / max) * 100).toFixed(1)}%`,
                charterWidth: `${((charter[index] / max) * 100).toFixed(1)}%`,
                total: totals[index]
            }))
        },
        // 备案趟次按里程分布（伪 3D 立方柱，蓝系）
        mileageSeries() {
            return [{ name: '备案趟次', color: '#2D87FF', topColor: '#5A9DFF', data: this.mileageBars.values }]
        }
    },
    watch: {
        volumeTrend() {
            if (this._volume) this.renderVolumeChart()
        },
        hasBoxSelectVehicles(value) {
            if (!value) {
                this.stopMapBoxSelect()
                this.mapSelectEnabled = false
            }
        }
    },
    mounted() {
        loadTopicData('coach')
        this.$nextTick(() => {
            this.initOwnChart(this.$refs.volumeChart, 'volume', () => this.renderVolumeChart())
        })
    },
    activated() {
        // keep-alive 恢复时同步独立实例尺寸（mixin 的 activated 只处理 this.chart）
        this.$nextTick(() => {
            ['mileage', 'volume'].forEach(key => {
                if (this[`_${key}`]) this[`_${key}`].resize()
            })
        })
    },
    beforeDestroy() {
        this.stopMapBoxSelect()
        this.disposeOwnChart('volume')
    },
    methods: {
        async onMapSelectToggle(checked) {
            if (checked) await this.startMapBoxSelect()
            else this.stopMapBoxSelect()
        },
        async startMapBoxSelect() {
            this.stopMapBoxSelect()
            try {
                await mapService.ready()
                const T = mapService.getT()
                const map = mapService.getMap()
                if (!T || !map) throw new Error('地图尚未初始化')
                this._rectDrawDone = false
                this._rectDrawHandler = event => {
                    if (this._rectDrawDone) return
                    this._rectDrawDone = true
                    this.onRectangleDraw(event)
                }
                const bindDraw = tool => {
                    if (typeof tool.addEventListener === 'function') tool.addEventListener('draw', this._rectDrawHandler)
                    if (typeof tool.on === 'function') tool.on('draw', this._rectDrawHandler)
                }
                if (T.RectangleTool) {
                    const tool = new T.RectangleTool(map, { follow: true })
                    bindDraw(tool)
                    tool.open()
                    this._rectTool = tool
                    return
                }
                if (T.MouseTool) {
                    const tool = new T.MouseTool(map)
                    bindDraw(tool)
                    tool.rectangle()
                    this._rectTool = tool
                    return
                }
                this.mapSelectEnabled = false
                if (this.$message) this.$message.warning('当前地图不支持矩形框选')
            } catch (e) {
                console.warn('[两客框选] 开启失败', e)
                this.mapSelectEnabled = false
                if (this.$message) this.$message.warning('地图尚未就绪，请稍后再试')
            }
        },
        stopMapBoxSelect() {
            const tool = this._rectTool
            if (tool) {
                if (this._rectDrawHandler && typeof tool.removeEventListener === 'function') {
                    tool.removeEventListener('draw', this._rectDrawHandler)
                }
                if (this._rectDrawHandler && typeof tool.off === 'function') {
                    tool.off('draw', this._rectDrawHandler)
                }
                if (typeof tool.clear === 'function') tool.clear()
                if (typeof tool.close === 'function') tool.close()
                if (typeof tool.disable === 'function') tool.disable()
            }
            this._rectTool = null
            this._rectDrawHandler = null
        },
        onRectangleDraw(event) {
            let points = event && (event.currentLnglats || event.lnglats || (event.lnglat && [event.lnglat]))
            if (!points && event && event.rectangle && typeof event.rectangle.getLngLats === 'function') {
                points = event.rectangle.getLngLats()
            }
            if (!points && event && event.rectangle && typeof event.rectangle.getBounds === 'function') {
                const bounds = event.rectangle.getBounds()
                if (bounds && typeof bounds.getSouthWest === 'function' && typeof bounds.getNorthEast === 'function') {
                    points = [bounds.getSouthWest(), bounds.getNorthEast()]
                }
            }
            const readLng = point => {
                if (!point) return NaN
                if (Array.isArray(point)) return Number(point[0])
                if (typeof point.getLng === 'function') return Number(point.getLng())
                return Number(point.lng)
            }
            const readLat = point => {
                if (!point) return NaN
                if (Array.isArray(point)) return Number(point[1])
                if (typeof point.getLat === 'function') return Number(point.getLat())
                return Number(point.lat)
            }
            const lngs = (points || []).map(readLng)
            const lats = (points || []).map(readLat)
            if (!lngs.length || lngs.some(Number.isNaN) || lats.some(Number.isNaN)) {
                this.finishBoxSelect([])
                return
            }
            this.boxBounds = {
                minLng: Math.min(...lngs),
                maxLng: Math.max(...lngs),
                minLat: Math.min(...lats),
                maxLat: Math.max(...lats)
            }
            this.finishBoxSelect(coachVehiclesInBounds(this.boxBounds))
        },
        finishBoxSelect(records) {
            this.boxRecords = records || []
            this.stopMapBoxSelect()
            this.mapSelectEnabled = false
            if (!this.boxRecords.length) {
                this.boxBounds = null
                if (this.$message) this.$message.warning('框选范围内没有两客车运行车辆')
                return
            }
            this.boxVisible = true
        },
        onBoxNotify(records) {
            if (this.$message) this.$message.success(`已生成 ${records.length} 条提醒`)
        },
        onBoxExport(records) {
            if (this.$message) this.$message.success(`已导出 ${records.length} 条告知清单`)
        },
        coachMode(cardKey) {
            return cardKey === 'bus' ? 'scheduled' : 'charter'
        },
        statDimension(label) {
            if (label.indexOf('人员') >= 0) return 'staff'
            if (label.indexOf('车辆') >= 0) return 'vehicle'
            if (label.indexOf('公司') >= 0) return 'company'
            return 'line'
        },
        openCoachList(dimension, mode = 'all') {
            this.listQuery = {
                dimension: dimension === 'vehicles' ? 'vehicle' : dimension,
                mode,
                modeName: mode === 'scheduled' ? '班车' : mode === 'charter' ? '包车' : ''
            }
            this.detailVisible = false
            this.listVisible = true
        },
        openCoachDetail(row) {
            this.detailRow = row
            this.detailQuery = { dimension: this.listQuery.dimension, mode: this.listQuery.mode }
            this.detailVisible = true
        },
        openLineList(key) {
            const mode = key === 'charter' ? 'charter' : 'scheduled'
            this.listQuery = { dimension: 'line', mode, modeName: mode === 'charter' ? '包车' : '班车' }
            this.detailVisible = false
            this.listVisible = true
        },
        openWarningList(item) {
            const name = (item && item.name) || '预警事件'
            this.warningQuery = {
                title: name,
                type: name,
                scope: `当前筛选：预警类型：${name} 时间范围：${this.warningPeriod === 'week' ? '近7天' : '近30天'}`
            }
            this.warningVisible = true
        },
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
        // 客运量走势：班车（蓝，带面积背景）/ 包车（青）双折线，legend 右上
        renderVolumeChart() {
            if (!this._volume) return
            this._volume.setOption({
                legend: {
                    right: 0,
                    top: 0,
                    itemWidth: 14,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { fontSize: 11 },
                    data: ['班车', '包车']
                },
                grid: grid({ left: 8, right: 8, top: 26, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(this.volumeTrend.labels, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 0 }
                }),
                yAxis: valueAxis({ max: this.volumeAxis.max, interval: this.volumeAxis.interval, axisLabel: { color: '#4a5b7d', fontSize: 10 }}),
                series: [
                    {
                        name: '班车',
                        type: 'line',
                        data: this.volumeTrend.bus,
                        smooth: true,
                        symbol: 'emptyCircle',
                        lineStyle: { width: 2, color: '#2D87FF' },
                        itemStyle: { color: '#2D87FF' },
                        // 折线下方的淡蓝渐变面积背景（按 UI 稿）
                        areaStyle: {
                            color: {
                                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                                colorStops: [
                                    { offset: 0, color: 'rgba(45, 135, 255, 0.25)' },
                                    { offset: 1, color: 'rgba(45, 135, 255, 0.02)' }
                                ]
                            }
                        }
                    },
                    { name: '包车', type: 'line', data: this.volumeTrend.charter, smooth: true, symbol: 'emptyCircle', lineStyle: { width: 2, color: '#3ED0C0' }, itemStyle: { color: '#3ED0C0' }}
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
