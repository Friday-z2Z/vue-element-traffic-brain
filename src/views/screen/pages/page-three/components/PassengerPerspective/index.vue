<template>
    <div class="passenger-perspective-page">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <TopicDetail
                    v-if="activeTopic"
                    side="left"
                    :topic-key="activeTopic"
                    @back="resetTopic"
                    @enterprises="$refs.bikeEnterprises.open($event)"
                />
                <ScreenPanel v-if="!activeTopic" title="客运量总览" fill>
                    <template #extra>
                        <div class="passenger-perspective-page__filters">
                            <!-- 复用工程在线·区域占比的饼图/柱状图切换组件（OverviewSegmenter，flat 皮肤） -->
                            <OverviewSegmenter
                                v-model="period"
                                :options="periodOptions"
                                :block="false"
                                variant="flat"
                                track-bg="#fff"
                                track-border="1px solid #BCDAFF"
                                track-radius="4px"
                                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                            />
                            <ScreenDatePicker
                                v-model="selectedDate"
                                :type="period === 'year' ? 'year' : 'month'"
                                :clearable="false"
                                :editable="false"
                                class="passenger-perspective-page__value"
                            />
                        </div>
                    </template>

                    <PassengerOverview :data="overviewData" />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="客运量趋势" fill>
                    <template #extra>
                        <ScreenFilterBar>
                            <el-select
                                v-model="trendMetric"
                                size="mini"
                                popper-class="screen-select-dropdown"
                                class="passenger-perspective-page__metric"
                            >
                                <el-option
                                    v-for="option in metricOptions"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>
                        </ScreenFilterBar>
                    </template>

                    <div class="passenger-perspective-page__trend">
                        <PassengerTrend :data="trendPayload" />
                    </div>
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="区县分布" fill>
                    <DistrictDistribution :chart-data="districtData" />
                </ScreenPanel>
            </template>

            <template #right>
                <TopicDetail
                    v-if="activeTopic"
                    side="right"
                    :topic-key="activeTopic"
                />
                <ScreenPanel v-if="!activeTopic" title="城际客运总览" fill>
                    <template #extra>
                        <ScreenFilterBar>
                            <ScreenDatePicker
                                v-model="intercityYear"
                                type="year"
                                :clearable="false"
                                :editable="false"
                                class="passenger-perspective-page__value"
                            />
                        </ScreenFilterBar>
                    </template>

                    <IntercityOverview :data="intercityData" />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="城际客运分析" fill>
                    <template #extra>
                        <ScreenFilterBar>
                            <el-select
                                v-model="analysisMode"
                                size="mini"
                                popper-class="screen-select-dropdown"
                                class="passenger-perspective-page__analysis-mode"
                            >
                                <el-option
                                    v-for="option in modeOptions"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>
                            <ScreenDatePicker
                                v-model="analysisYear"
                                type="year"
                                :clearable="false"
                                :editable="false"
                                class="passenger-perspective-page__value"
                            />
                            <ScreenSegmenter
                                v-if="analysisMode === 'water'"
                                v-model="analysisMetric"
                                :options="analysisMetricOptions"
                                variant="flat"
                                track-bg="#fff"
                                track-border="1px solid #BCDAFF"
                                track-radius="4px"
                                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                                class="passenger-perspective-page__analysis-metric"
                            />
                        </ScreenFilterBar>
                    </template>

                    <IntercityAnalysis :data="analysisData" />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="重大节假日客流专题" fill>
                    <template #extra>
                        <ScreenFilterBar>
                            <el-select
                                v-model="holidayKey"
                                size="mini"
                                popper-class="screen-select-dropdown"
                                class="passenger-perspective-page__holiday"
                            >
                                <el-option
                                    v-for="option in holidayOptions"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>
                        </ScreenFilterBar>
                    </template>

                    <HolidayPassengerFlow :data="holidayData" />
                </ScreenPanel>
            </template>
        </ScreenDualColumn>

        <div v-if="!activeTopic" class="passenger-perspective-page__stations" :style="stationLegendStyle" @click.stop @mousedown.stop @touchstart.stop @dblclick.stop>
            <button
                v-if="!stationOpen"
                type="button"
                class="passenger-perspective-page__station-toggle"
                @click="stationOpen = true"
            ><i class="el-icon-map-location" />图层</button>
            <div v-else class="passenger-perspective-page__station-list">
                <button type="button" class="passenger-perspective-page__station-close" aria-label="收起图层" @click="stationOpen = false">×</button>
                <div class="passenger-perspective-page__station-title">客运站点</div>
                <label
                    v-for="station in stationOptions"
                    :key="station.id || station.name"
                    class="passenger-perspective-page__station-item"
                >
                    <input v-model="selectedStationNames" type="checkbox" :value="station.name" @change="renderStationPoints">
                    <i class="passenger-perspective-page__station-dot" />
                    <span @click.prevent="openStation(station)">{{ station.name }}</span>
                </label>
                <div class="passenger-perspective-page__station-search">
                    <input
                        v-model="stationKeyword"
                        placeholder="请输入客运站点名称"
                        maxlength="50"
                        @keyup.enter="searchStations"
                    >
                    <button type="button" @click="searchStations">查询</button>
                </div>
            </div>
        </div>
        <BikeEnterpriseDialog ref="bikeEnterprises" />
        <MapDock
            class="passenger-perspective-page__dock"
            :active-key="activeTopic"
            @select="handleTopicSelect"
        />
        <VehicleLegend v-if="activeTopic" :active-key="activeTopic" @legend-visibility="onLegendVisibility" />
        <StationFlowDialog :visible.sync="stationVisible" :station="currentStation" />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn, ScreenFilterBar, ScreenDatePicker, ScreenSegmenter } from '@/views/screen/components'
import { getCurrentMonth, getCurrentYear } from '@/views/screen/utils/date'
import OverviewSegmenter from '@/views/screen/pages/page-one/components/ProjectOnline/components/OverviewSegmenter'
import PassengerOverview from './components/PassengerOverview'
import PassengerTrend from './components/PassengerTrend'
import DistrictDistribution from './components/DistrictDistribution'
import IntercityOverview from './components/IntercityOverview'
import IntercityAnalysis from './components/IntercityAnalysis'
import HolidayPassengerFlow from './components/HolidayPassengerFlow'
import MapDock from '../MapDock'
import VehicleLegend from '../PassengerOnline/components/VehicleLegend'
import { mapService } from '@/utils/map'
import TopicDetail from '../TopicDetail'
import BikeEnterpriseDialog from '../../dialogs/BikeEnterpriseDialog'
import StationFlowDialog from '../../dialogs/StationFlowDialog'
import { stationNames } from '../../dialogs/stationData'
import { periodOptions } from './data'
import { metricOptions } from './trend'
import { modeOptions, analysisMetricOptions } from './intercityAnalysis'
import {
    intercityView,
    loadCoachStations,
    loadHolidayFlow,
    loadHolidayOptions,
    loadIntercityAnalysis,
    loadPassengerDistricts,
    loadPassengerVolume,
    trendFromBoard
} from '../../travel/query'

export default {
    name: 'PassengerPerspective',
    components: {
        ScreenPanel,
        ScreenDualColumn,
        ScreenFilterBar,
        ScreenDatePicker,
        ScreenSegmenter,
        OverviewSegmenter,
        PassengerOverview,
        PassengerTrend,
        BikeEnterpriseDialog,
        DistrictDistribution,
        IntercityOverview,
        IntercityAnalysis,
        HolidayPassengerFlow,
        MapDock,
        VehicleLegend,
        TopicDetail,
        StationFlowDialog
    },
    data() {
        return {
            periodOptions,
            metricOptions,
            modeOptions,
            analysisMetricOptions,
            holidayOptions: [],
            period: 'month',
            month: getCurrentMonth(),
            year: getCurrentYear(),
            trendMetric: 'total',
            intercityYear: getCurrentYear(),
            analysisMode: 'road',
            analysisYear: getCurrentYear(),
            analysisMetric: 'passenger',
            holidayKey: '',
            overviewData: { summary: { volume: '-', mileage: '-' }, rows: [] },
            districtData: { districts: [], categories: [], unit: '人次' },
            trendPayload: { volume: [], yoy: [], categories: [], max: 1, interval: 1, unit: '人次' },
            intercityData: { totalWan: '-', totalYoyText: '-', rows: [] },
            analysisData: { mode: 'road', stats: [], rows: [], line: null, chartMax: 1 },
            holidayData: { days: [], items: [], grand: null, unit: '人次' },
            stationOpen: false,
            stationSideWidth: 500,
            stationLeftCollapsed: false,
            stationMapFullscreen: false,
            stationVisible: false,
            currentStation: null,
            stationKeyword: '',
            stationOptions: [],
            allStations: [],
            selectedStationNames: [...stationNames],
            activeTopic: ''
        }
    },
    computed: {
        stationLegendStyle() {
            const left = this.stationMapFullscreen ? 16 : (this.stationLeftCollapsed ? 56 : this.stationSideWidth + 56)
            return { left: `${left}px` }
        },
        selectedDate: {
            get() {
                return this.period === 'year' ? this.year : this.month
            },
            set(value) {
                if (this.period === 'year') this.year = value
                else this.month = value
            }
        },
        selectedValue() {
            return this.period === 'year' ? this.year : this.month
        }
    },
    watch: {
        period() { this.loadUrban() },
        month() { this.loadUrban() },
        year() { this.loadUrban() },
        trendMetric() { this.loadTrend() },
        intercityYear() { this.loadIntercity() },
        analysisMode() { this.loadAnalysis() },
        analysisYear() { this.loadAnalysis() },
        analysisMetric() { this.loadAnalysis() },
        holidayKey() { this.loadHoliday() }
    },
    created() {
        if (this.$EventBus) {
            this.$EventBus.$on('screen-right-panel-collapse', this.onStationPanelCollapse)
            this.$EventBus.$on('screen-map-fullscreen', this.onStationMapFullscreen)
        }
        this.loadUrban()
        this.loadTrend()
        this.loadIntercity()
        this.loadAnalysis()
        this.loadHolidays()
        this.loadStations()
    },
    activated() {
        this._stationPageActive = true
        if (!this.activeTopic) {
            this.$emit('legend-visibility', {})
            this.renderStationPoints()
        }
    },
    deactivated() {
        this._stationPageActive = false
        mapService.clearGroup('passenger-perspective-stations')
    },
    beforeDestroy() {
        this._stationPageActive = false
        mapService.clearGroup('passenger-perspective-stations')
        if (this.$EventBus) {
            this.$EventBus.$off('screen-right-panel-collapse', this.onStationPanelCollapse)
            this.$EventBus.$off('screen-map-fullscreen', this.onStationMapFullscreen)
        }
    },
    methods: {
        onStationPanelCollapse(payload = {}) {
            const width = parseFloat(payload.sideWidth)
            this.stationSideWidth = Number.isFinite(width) ? width : 500
            this.stationLeftCollapsed = Boolean(payload.leftCollapsed)
        },
        onStationMapFullscreen(active) {
            this.stationMapFullscreen = Boolean(active)
        },
        transportMode() {
            return this.trendMetric === 'total' ? '' : this.trendMetric
        },
        async loadStations() {
            const rows = await loadCoachStations().catch(() => [])
            const visibleRows = rows.filter(station => stationNames.includes(station.name))
            if (rows.length) {
                this.allStations = visibleRows
            } else {
                // 接口无数据/异常时回退为原型四站名单（点击弹窗会提示暂无数据）
                this.allStations = stationNames.map(name => ({ id: null, name }))
            }
            this.searchStations()
            this.renderStationPoints()
            if (!this.currentStation && this.stationOptions.length) {
                this.currentStation = this.stationOptions[0]
            }
        },
        searchStations() {
            const keyword = (this.stationKeyword || '').trim()
            this.stationOptions = this.allStations.filter(station => station.name.includes(keyword))
        },
        async renderStationPoints() {
            if (!this._stationPageActive || this.activeTopic) return
            try {
                await mapService.ready()
            } catch (e) {
                return
            }
            if (!this._stationPageActive || this.activeTopic) return
            const group = 'passenger-perspective-stations'
            mapService.clearGroup(group)
            this.allStations.filter(station => this.selectedStationNames.includes(station.name)).forEach(station => {
                const lng = Number(station.longitude)
                const lat = Number(station.latitude)
                if (!lng || !lat || Math.abs(lng) > 180 || Math.abs(lat) > 90) return
                mapService.addPoi({ code: `coach-station-${station.id}`, name: station.name, lng, lat, iconShape: 'pin', onClick: () => this.openStation(station) }, {}, group)
            })
        },
        openStation(station) {
            if (!station) return
            this.currentStation = station
            this.stationVisible = true
        },
        async loadUrban() {
            const payload = await loadPassengerVolume({
                scope: 'urban',
                year: this.period === 'year' ? this.year : this.month,
                month: this.period === 'year' ? '' : this.month
            }).catch(() => null)
            this.overviewData = payload ? { summary: payload.summary, rows: payload.rows } : { summary: { volume: '-', mileage: '-' }, rows: [] }
            // 区县分布走独立接口：区县 × 分方式，接口异常时返回空结构兜底
            this.districtData = await loadPassengerDistricts({
                year: this.period === 'year' ? this.year : this.month,
                month: this.period === 'year' ? '' : this.month
            })
            this.loadTrend()
        },
        async loadTrend() {
            const payload = await loadPassengerVolume({
                scope: 'urban',
                year: this.period === 'year' ? this.year : this.month,
                month: '',
                transportMode: this.transportMode()
            }).catch(() => null)
            if (this.period === 'year' && payload) {
                const volume = payload.overview && payload.overview.passengerVolume
                this.trendPayload = {
                    volume: [volume || 0],
                    yoy: [payload.yoy],
                    categories: [`${String(this.year).slice(0, 4)}年`],
                    max: Math.ceil((Number(volume) || 1) * 1.15),
                    interval: Math.ceil((Number(volume) || 1) * 1.15 / 4),
                    unit: '人次',
                    yoyMax: 8
                }
                return
            }
            this.trendPayload = trendFromBoard(payload && payload.board)
        },
        async loadIntercity() {
            const payload = await loadPassengerVolume({
                scope: 'intercity',
                year: this.intercityYear
            }).catch(() => null)
            this.intercityData = intercityView(payload)
        },
        async loadAnalysis() {
            this.analysisData = await loadIntercityAnalysis(this.analysisMode, this.analysisYear, this.analysisMetric).catch(() => ({
                mode: this.analysisMode,
                stats: [],
                rows: [],
                line: null,
                chartMax: 1
            }))
        },
        async loadHolidays() {
            const options = await loadHolidayOptions().catch(() => [])
            this.holidayOptions = options
            this.holidayKey = options.length ? options[0].value : ''
            if (!this.holidayKey) this.holidayData = { days: [], items: [], grand: null, unit: '人次' }
        },
        async loadHoliday() {
            if (!this.holidayKey) return
            this.holidayData = await loadHolidayFlow(this.holidayKey).catch(() => ({
                days: [],
                items: [],
                grand: null,
                unit: '人次'
            }))
        },
        handleTopicSelect(key) {
            this.activeTopic = key
            mapService.clearGroup('passenger-perspective-stations')
        },
        onLegendVisibility(visibility) {
            this.$emit('legend-visibility', visibility)
        },
        resetTopic() {
            this.activeTopic = ''
            this.$emit('legend-visibility', {})
            this.renderStationPoints()
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
