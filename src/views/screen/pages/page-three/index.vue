<template>
    <div class="page-three view-content">
        <div class="page-three-menu u-flex-x-center">
            <ScreenSecondMenu
                :value="activeTab"
                :options="menuOptions"
                @input="handleTabChange"
                @reclick="handleTabReclick"
            />
        </div>
        <div class="page-three-content">
            <keep-alive>
                <component
                    :is="currentTab.component"
                    ref="currentPage"
                    :key="activeTab"
                    @legend-visibility="onLegendVisibility"
                    @layer-change="onSmartLayer"
                />
            </keep-alive>
        </div>
        <TaxiDialog :visible.sync="taxiVisible" :record="taxiRecord" :type="taxiType" />
        <BikeDialog :visible.sync="bikeVisible" :record="bikeRecord" :type="bikeType" />
        <BusDialog :visible.sync="busVisible" :record="busRecord" :type="busType" />
        <CoachDialog
            :visible.sync="coachVisible"
            :record="coachRecord"
            :type="coachType"
            @locate="handleCoachLocate"
            @track="handleCoachTrack"
        />
        <TrackQuery ref="trackQuery" :left-delta="20" show-vehicle-category />
    </div>
</template>

<script>
import { ScreenSecondMenu } from '@/views/screen/components'
import MapPageMixin from '../../mixins/mapPage'
import { tabs, defaultTab } from './tabs'
import { mapService } from '@/utils/map'
import { SMART_MAP_GROUP, stationMapPoints, SMART_STATION_LAYER } from './mapLocate'
import { groupsFromVisibility, renderLegendPois, clearLegendPois } from './legendMap'
import { loadAllStations, stationRowsFrom } from './travel/query'
import { loadTopicData, onTopicChange, topicState } from './travel/topic'
import TaxiDialog from './dialogs/TaxiDialog'
import BikeDialog from './dialogs/BikeDialog'
import BusDialog from './dialogs/BusDialog'
import CoachDialog from './dialogs/CoachDialog'
import TrackQuery from '../page-two/components/TrackQuery'

export default {
    name: 'PageThree',
    components: { ScreenSecondMenu, TaxiDialog, BikeDialog, BusDialog, CoachDialog, TrackQuery },
    mixins: [MapPageMixin],
    data() {
        return {
            activeTab: defaultTab,
            mapPoints: [],
            legendVisible: { bus: true },
            smartLayers: {
                'coach-site': false,
                driving: true,
                repair: true,
                level1: false,
                level2: false,
                level3: false,
                parking: true,
                stop: true,
                rail: true,
                bike: true
            },
            smartKeyword: '',
            taxiVisible: false,
            taxiRecord: null,
            taxiType: 'cruise',
            bikeVisible: false,
            bikeRecord: null,
            bikeType: 'bike',
            busVisible: false,
            busRecord: null,
            busType: 'vehicle',
            coachVisible: false,
            coachRecord: null,
            coachType: 'coach'
        }
    },
    computed: {
        menuOptions() {
            return tabs.map(({ key, label }) => ({ key, label }))
        },
        currentTab() {
            return tabs.find(tab => tab.key === this.activeTab) || tabs[0]
        }
    },
    watch: {
        activeTab() {
            this.refreshMap()
        }
    },
    mounted() {
        loadTopicData('bus')
        this._offTopicChange = onTopicChange(() => {
            if (this._mapPageDestroyed) return
            if (this.activeTab === 'passenger-online' || this.activeTab === 'passenger-perspective') this.renderLegendPoints()
        })
        this.refreshMap()
    },
    activated() {
        this.refreshMap()
    },
    deactivated() {
        this.clearLegendPoints()
    },
    beforeDestroy() {
        if (this._offTopicChange) this._offTopicChange()
        this._offTopicChange = null
        this.clearLegendPoints()
    },
    methods: {
        // 切换页签前先把当前页退出专题，避免 keep-alive 缓存专题状态
        handleTabChange(key) {
            this.resetCurrentTopic()
            this.activeTab = key
        },
        handleTabReclick() {
            this.resetCurrentTopic()
        },
        resetCurrentTopic() {
            const page = this.$refs.currentPage
            if (page && typeof page.resetTopic === 'function') {
                page.resetTopic()
            }
        },
        onSmartLayer(payload = {}) {
            this.smartLayers = Object.assign({}, this.smartLayers, payload.layers || {})
            this.smartKeyword = payload.keyword || ''
            if (this.activeTab !== 'smart-travel') return
            this.clearPageMap(SMART_MAP_GROUP)
            this.renderPageMap()
        },
        onLegendVisibility(visibility) {
            this.legendVisible = visibility || {}
            if (this.activeTab !== 'passenger-online' && this.activeTab !== 'passenger-perspective') return
            this.renderLegendPoints()
        },
        onLegendPoiClick(point) {
            if (!point) return
            if (point.group === 'cruise-taxi' || point.group === 'online-taxi') {
                this.taxiType = point.group === 'online-taxi' ? 'online' : 'cruise'
                this.taxiRecord = {}
                this.taxiVisible = true
                return
            }
            if (point.group === 'bike' || point.group === 'e-bike') {
                this.bikeType = point.group === 'e-bike' ? 'e-bike' : 'bike'
                this.bikeRecord = point.record || {}
                this.bikeVisible = true
                return
            }
            if (['coach', 'shuttle', 'chartered'].includes(point.group)) {
                this.coachType = point.group === 'chartered' ? 'charter' : 'scheduled'
                this.coachRecord = point
                this.coachVisible = true
                return
            }
            const isBusPoi = ['bus', 'bus-vehicle', 'bus-station'].includes(point.group) ||
                (typeof point.code === 'string' && point.code.indexOf('bus-') === 0)
            if (isBusPoi) {
                this.busType = point.group === 'bus-station' ? 'station' : 'vehicle'
                if (this.busType === 'station') topicState.bus.activeStation = point
                else topicState.bus.activeVehicle = point
                this.busRecord = point
                this.busVisible = true
            }
        },
        handleCoachLocate(point) {
            if (!point || point.lng === undefined || point.lat === undefined) return
            mapService.setCenter(point.lng, point.lat)
            this.coachVisible = false
        },
        handleCoachTrack(payload) {
            const track = this.$refs.trackQuery
            const plateNo = payload && payload.plateNo
            if (!track || !plateNo) return
            this.coachVisible = false
            this.$nextTick(() => {
                track.form.plateNo = plateNo
                track.handleSearch()
            })
        },
        clearLegendPoints() {
            if (this._legendReadyHandler && this.$EventBus) {
                this.$EventBus.$off('screen-map-ready', this._legendReadyHandler)
            }
            this._legendReadyHandler = null
            clearLegendPois()
        },
        renderLegendPoints() {
            const groups = groupsFromVisibility(this.legendVisible)
            if (!groups.length) {
                this.clearLegendPoints()
                return
            }
            if (!mapService.isReady()) {
                this._legendReadyHandler = () => {
                    this._legendReadyHandler = null
                    if ((this.activeTab === 'passenger-online' || this.activeTab === 'passenger-perspective') && !this._mapPageDestroyed) {
                        renderLegendPois(groups, this.onLegendPoiClick)
                    }
                }
                if (this.$EventBus) this.$EventBus.$once('screen-map-ready', this._legendReadyHandler)
                return
            }
            renderLegendPois(groups, this.onLegendPoiClick)
        },
        async refreshMap() {
            const tab = this.activeTab
            this.clearPageMap(SMART_MAP_GROUP)
            this.clearLegendPoints()
            this.mapPoints = []
            try {
                if (tab === 'smart-travel') {
                    const rows = await loadAllStations()
                    if (this.activeTab !== tab) return
                    this.mapPoints = stationMapPoints(stationRowsFrom(rows))
                } else if (tab === 'passenger-online' || tab === 'passenger-perspective') {
                    this.renderLegendPoints()
                }
            } catch (e) {
                this.mapPoints = []
                this.clearLegendPoints()
            }
            if (this.activeTab === tab) this.renderPageMap()
        },
        pageMapConfig() {
            // 按图层勾选和查询关键字过滤场站点位
            if (this.activeTab !== 'smart-travel' || !this.mapPoints.length) return null
            const keyword = (this.smartKeyword || '').trim()
            const layers = this.smartLayers || {}
            const points = this.mapPoints.filter(point => {
                const layer = SMART_STATION_LAYER[point.stationType]
                if (layer && layers[layer] === false) return false
                if (keyword && String(point.name || '').indexOf(keyword) === -1) return false
                return true
            })
            if (!points.length) return null
            return {
                group: SMART_MAP_GROUP,
                points,
                options: { iconSize: 26 }
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
