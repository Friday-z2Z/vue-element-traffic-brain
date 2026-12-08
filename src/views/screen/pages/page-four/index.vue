<template>
    <div :class="['page-four', 'view-content', { 'page-four--content-bg': activeTab === 'product-map' }]">
        <div v-if="!isDisposalPage" class="page-four-menu u-flex-x-center">
            <ScreenSegmenter
                v-if="activeTab === 'product-map'"
                v-model="activeTransport"
                class="page-four-menu__side"
                :options="leftTransportOptions"
                variant="screen"
                size="large"
                block
            />
            <ScreenSecondMenu v-model="activeTab" :options="menuOptions" />
            <ScreenSegmenter
                v-if="activeTab === 'product-map'"
                v-model="activeTransport"
                class="page-four-menu__side"
                :options="rightTransportOptions"
                variant="screen"
                size="large"
                block
            />
        </div>
        <ProductMapOverview
            v-if="activeTab === 'product-map' && activeTransport === 'overview'"
        />
        <ProductMapTransport
            v-else-if="activeTab === 'product-map'"
            :transport="activeTransport"
        />
        <div v-if="isDisposalPage" class="page-four-disposal">
            <ScreenPanel class="page-four-disposal__panel" title="企业预警问题清单" mode="sub" fill>
                <template #extra>
                    <div class="page-four-disposal__actions">
                        <el-button plain>导出清单</el-button>
                        <el-button type="primary">批量推送执法单位</el-button>
                    </div>
                </template>
                <DisposalStats />
                <DisposalStatus />
                <DisposalTable
                    :page="disposalPage"
                    :page-size="disposalPageSize"
                    @selection-change="disposalSelectedCount = $event"
                />
                <div class="page-four-pagination">
                    <span class="page-four-pagination__info">
                        共 {{ disposalTotal }} 条 · 第 {{ disposalPage }}/{{ disposalPageCount }} 页 ·
                        已选 <em class="page-four-pagination__count">{{ disposalSelectedCount }}</em> 条
                    </span>
                    <Pagination
                        layout="prev, pager, next"
                        :total="disposalTotal"
                        :page.sync="disposalPage"
                        :page-size.sync="disposalPageSize"
                        :auto-scroll="false"
                    />
                </div>
            </ScreenPanel>
        </div>
        <CodingFloatingPanel
            v-if="enterpriseCodeActive && activeControl === 'coding'"
            :code="activeCoding"
            :style="codingFloatingStyle"
        />
        <AnalysisFloatingPanel
            v-if="enterpriseCodeActive && activeControl === 'analysis'"
            :style="analysisFloatingStyle"
        />
        <RiskFloatingPanel
            v-if="enterpriseCodeActive && activeControl === 'risk'"
            :style="analysisFloatingStyle"
        />
        <EnterpriseLegend
            v-if="enterpriseCodeActive && activeControl === 'coding'"
            :items="codingLegendItems"
        />
        <AnalysisLegend
            v-if="enterpriseCodeActive && activeControl === 'analysis'"
        />
        <RiskLegend
            v-if="enterpriseCodeActive && activeControl === 'risk'"
        />
        <template v-if="enterpriseCodeActive && activeControl === 'overview'">
            <Segmenter
                v-model="activeOverviewView"
                class="page-four-overview-view"
                :style="overviewViewStyle"
                :options="overviewViewOptions"
            />
            <OverviewFloatingPanel
                :view="activeOverviewView"
                :industry="activeIndustry"
                :style="overviewFloatingStyle"
            />
            <EnterpriseLegend :industry="activeIndustry" />
        </template>
        <ScreenDualColumn v-if="showEnterpriseContent">
            <template #left>
                <div class="page-four-left">
                    <template v-if="activeControl === 'overview'">
                        <ScreenSegmenter
                            v-model="activeIndustry"
                            class="page-four-industry"
                            :options="industryOptions"
                            variant="screen"
                            size="large"
                            block
                        />
                        <CoreInsightPanel :industry="activeIndustry" />
                        <DistrictDistributionPanel :industry="activeIndustry" />
                        <EnterpriseTypePanel :industry="activeIndustry" />
                    </template>
                    <template v-else-if="activeControl === 'coding'">
                        <CodingSwitcher v-model="activeCoding" :options="codingOptions" />
                        <CodingOverviewPanel class="page-four-panel--coding" :code="activeCoding" />
                        <CodingTrendPanel class="page-four-panel--trend" :code="activeCoding" />
                    </template>
                    <template v-else-if="activeControl === 'analysis'">
                        <MonitoringRankPanel />
                        <WarningTypePanel />
                    </template>
                    <template v-else-if="activeControl === 'risk'">
                        <RiskWarningPanel
                            :active-index="activeRiskIndex"
                            :active-tab="activeRiskTab"
                            @select="activeRiskIndex = $event"
                            @tab-change="handleRiskTabChange"
                        />
                    </template>
                </div>
            </template>
            <template #right>
                <div class="page-four-right">
                    <ScreenPanel
                        :class="[
                            'page-four-panel',
                            'page-four-panel--chart',
                            'page-four-panel--top',
                            activeControl === 'coding' && 'page-four-panel--red-list'
                        ]"
                        :fill="false"
                        :style="firstPanelStyle"
                        :mode="activeControl === 'risk' ? 'sub' : 'default'"
                        :title="activeControl === 'overview' ? '从业人员总数统计' : (activeControl === 'coding' ? '红码企业清单' : (activeControl === 'analysis' ? '反馈情况分析' : (activeControl === 'risk' ? '预警企业详情' : '')))"
                    >
                        <template v-if="activeControl === 'overview'" #extra>
                            <span class="page-four-panel__subtitle">各运输方式年度货运量对比</span>
                        </template>
                        <template v-else-if="activeControl === 'coding'" #extra>
                            <span class="page-four-panel__note">实时滚动</span>
                        </template>
                        <template v-else-if="activeControl === 'analysis'" #extra>
                            <span class="page-four-panel__subtitle">本月 · 按反馈时效排名</span>
                        </template>
                        <template v-else-if="activeControl === 'risk'" #extra>
                            <span class="page-four-panel__note page-four-panel__district-tag">{{ activeRiskRow.type }}-{{ activeRiskRow.district }}</span>
                        </template>
                        <EmploymentStatsPanel v-if="activeControl === 'overview'" />
                        <RedEnterprisePanel v-else-if="activeControl === 'coding'" />
                        <FeedbackAnalysisPanel v-else-if="activeControl === 'analysis'" />
                        <RiskEnterpriseDetailPanel v-else-if="activeControl === 'risk'" :row="activeRiskRow" />
                        <keep-alive v-else>
                            <component
                                :is="currentTab.component"
                                :key="activeTab"
                                class="page-four-tab"
                                :industry="activeIndustry"
                                :control="activeControl"
                                v-bind="currentTab.props || {}"
                            />
                        </keep-alive>
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'analysis'"
                        class="page-four-panel"
                        title="预警种类构成 · 注册地划分"
                        auto-height
                    >
                        <template #extra>
                            <span class="page-four-panel__district-tag">默认全市</span>
                        </template>
                        <WarningDistrictPanel />
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'analysis'"
                        class="page-four-panel"
                        title="企业预警数排名"
                        fill
                    >
                        <template #extra>
                            <span class="page-four-panel__district-tag">全市近12个月累积</span>
                        </template>
                        <EnterpriseWarningRankPanel />
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'coding'"
                        class="page-four-panel page-four-panel--stay-rank"
                        title="红码停留时长排行"
                    >
                        <RedStayRankPanel />
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'coding'"
                        class="page-four-panel page-four-panel--district"
                        title="红黄码区县分布"
                    >
                        <template #extra>
                            <span class="page-four-panel__note">按注册地</span>
                        </template>
                        <RedYellowDistrictPanel />
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'overview'"
                        class="page-four-panel page-four-panel--list"
                        :style="{ flex: '0 0 370px', height: '370px' }"
                        title="重点企业清单"
                    >
                        <template #extra>
                            <span class="page-four-panel__note">按码红点击查看画像</span>
                        </template>
                        <KeyEnterprisePanel />
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'overview'"
                        class="page-four-panel page-four-panel--scale"
                        title="企业规模构成"
                    >
                        <template #extra>
                            <span class="page-four-panel__note">按注册资本</span>
                        </template>
                        <EnterpriseScalePanel />
                    </ScreenPanel>
                </div>
            </template>
        </ScreenDualColumn>
        <EnterpriseControlBar
            v-if="enterpriseCodeActive"
            v-model="activeControl"
            :tabs="controlTabs"
        />
    </div>
</template>

<script>
import disposalBg from '@/assets/page-four/disposal-bg.png'
import productMapBg from '@/assets/page-four/product-map-bg.png'
import ningboGeoRaw from '@/assets/geo/宁波市.geojson'
import { Segmenter, Pagination } from '@/components'
import { mapService } from '@/utils/map'
import { ScreenSecondMenu, ScreenPanel, ScreenDualColumn, ScreenSegmenter } from '@/views/screen/components'
import { tabs, defaultTab } from './tabs'
import { industryOptions, defaultIndustry } from './industry'
import { controlTabs, defaultControl } from './controlBar'
import { codingOptions, defaultCoding } from './coding'
import { overviewViewOptions, defaultOverviewView } from './overviewViews'
import { warningLegendRows } from './components/AnalysisLegend/data'
import EnterpriseControlBar from './components/ControlBar'
import CodingSwitcher from './components/CodingSwitcher'
import CodingOverviewPanel from './components/CodingOverviewPanel'
import CodingFloatingPanel from './components/CodingFloatingPanel'
import AnalysisFloatingPanel from './components/AnalysisFloatingPanel'
import RiskFloatingPanel from './components/RiskFloatingPanel'
import RiskLegend from './components/RiskLegend'
import AnalysisLegend from './components/AnalysisLegend'
import RedEnterprisePanel from './components/RedEnterprisePanel'
import RedStayRankPanel from './components/RedStayRankPanel'
import RedYellowDistrictPanel from './components/RedYellowDistrictPanel'
import DisposalStats from './components/DisposalStats'
import DisposalStatus from './components/DisposalStatus'
import DisposalTable from './components/DisposalTable'
import CodingTrendPanel from './components/CodingTrendPanel'
import CoreInsightPanel from './components/CoreInsightPanel'
import DistrictDistributionPanel from './components/DistrictDistributionPanel'
import EnterpriseTypePanel from './components/EnterpriseTypePanel'
import OverviewFloatingPanel from './components/OverviewFloatingPanel'
import EnterpriseLegend from './components/EnterpriseLegend'
import EmploymentStatsPanel from './components/EmploymentStatsPanel'
import KeyEnterprisePanel from './components/KeyEnterprisePanel'
import EnterpriseScalePanel from './components/EnterpriseScalePanel'
import MonitoringRankPanel from './components/MonitoringRankPanel'
import WarningTypePanel from './components/WarningTypePanel'
import FeedbackAnalysisPanel from './components/FeedbackAnalysisPanel'
import WarningDistrictPanel from './components/WarningDistrictPanel'
import EnterpriseWarningRankPanel from './components/EnterpriseWarningRankPanel'
import RiskWarningPanel from './components/RiskWarningPanel'
import RiskEnterpriseDetailPanel from './components/RiskEnterpriseDetailPanel'
import ProductMapOverview from './components/ProductMapOverview'
import ProductMapTransport from './components/ProductMapTransport'
import { riskRowsByTab } from './components/RiskWarningPanel/data'

const ANALYSIS_DISTRICT_GROUP = 'page-four-analysis-districts'
const ningboGeo = JSON.parse(ningboGeoRaw)
const warningByDistrict = warningLegendRows.reduce((map, item) => {
    map[item.name.replace(/[市区县]$/, '')] = item.value
    return map
}, {})
const WARNING_MIN = Math.min(...warningLegendRows.map(item => item.value))
const WARNING_MAX = Math.max(...warningLegendRows.map(item => item.value))

function warningFillColor(value) {
    const ratio = (value - WARNING_MIN) / (WARNING_MAX - WARNING_MIN || 1)
    const start = [247, 220, 220]
    const end = [255, 47, 47]
    const rgb = start.map((channel, index) => Math.round(channel + (end[index] - channel) * ratio))
    return `rgb(${rgb.join(',')})`
}

function getGeoBounds(geojson) {
    const bounds = { minLng: Infinity, minLat: Infinity, maxLng: -Infinity, maxLat: -Infinity }
    geojson.features.forEach(feature => {
        const polygons = (feature.geometry && feature.geometry.coordinates) || []
        polygons.forEach(polygon => polygon.forEach(ring => ring.forEach(([lng, lat]) => {
            bounds.minLng = Math.min(bounds.minLng, lng)
            bounds.minLat = Math.min(bounds.minLat, lat)
            bounds.maxLng = Math.max(bounds.maxLng, lng)
            bounds.maxLat = Math.max(bounds.maxLat, lat)
        })))
    })
    return bounds
}

const NINGBO_BOUNDS = getGeoBounds(ningboGeo)

export default {
    name: 'PageFour',
    components: {
        Segmenter,
        Pagination,
        ScreenSecondMenu,
        ScreenPanel,
        ScreenDualColumn,
        ScreenSegmenter,
        EnterpriseControlBar,
        CodingSwitcher,
        CodingOverviewPanel,
        CodingFloatingPanel,
        AnalysisFloatingPanel,
        RiskFloatingPanel,
        RiskLegend,
        AnalysisLegend,
        RedEnterprisePanel,
        RedStayRankPanel,
        RedYellowDistrictPanel,
        DisposalStats,
        DisposalStatus,
        DisposalTable,
        CodingTrendPanel,
        CoreInsightPanel,
        DistrictDistributionPanel,
        EnterpriseTypePanel,
        OverviewFloatingPanel,
        EnterpriseLegend,
        EmploymentStatsPanel,
        KeyEnterprisePanel,
        EnterpriseScalePanel,
        MonitoringRankPanel,
        WarningTypePanel,
        FeedbackAnalysisPanel,
        WarningDistrictPanel,
        EnterpriseWarningRankPanel,
        RiskWarningPanel,
        RiskEnterpriseDetailPanel,
        ProductMapOverview,
        ProductMapTransport
    },
    data() {
        return {
            activeTab: defaultTab,
            activeTransport: 'overview',
            leftTransportOptions: [
                { label: '总览', value: 'overview' },
                { label: '铁路', value: 'rail' },
                { label: '道路', value: 'road' },
                { label: '水上', value: 'water' },
                { label: '航空', value: 'air' }
            ],
            rightTransportOptions: [
                { label: '管道', value: 'pipeline' },
                { label: '多式联运', value: 'multimodal' },
                { label: '仓储', value: 'storage' },
                { label: '邮政', value: 'postal' },
                { label: '其他', value: 'other' }
            ],
            activeIndustry: defaultIndustry,
            industryOptions,
            activeControl: defaultControl,
            controlTabs,
            activeRiskTab: 0,
            activeRiskIndex: 0,
            activeCoding: defaultCoding,
            codingOptions,
            codingLegendItems: [
                { key: 'red', label: '红码', value: '8家', color: '#ef4c60' },
                { key: 'yellow', label: '黄码', value: '34家', color: '#ff9a3d' },
                { key: 'green', label: '绿码', value: '344家', color: '#16b886' }
            ],
            activeOverviewView: defaultOverviewView,
            overviewViewOptions,
            isMapFullscreen: false,
            disposalPage: 1,
            disposalPageSize: 16,
            disposalTotal: 139,
            disposalSelectedCount: 0
        }
    },
    computed: {
        menuOptions() {
            return tabs.map(({ key, label }) => ({ key, label }))
        },
        currentTab() {
            return tabs.find(tab => tab.key === this.activeTab) || tabs[0]
        },
        enterpriseCodeActive() {
            return this.activeTab === 'enterprise-governance-code'
        },
        districtRenderMode() {
            if (!this.enterpriseCodeActive) return ''
            if (this.activeControl === 'analysis') return 'analysis'
            if (this.activeControl === 'risk') return 'risk'
            return ''
        },
        currentRiskRows() {
            return riskRowsByTab[this.activeRiskTab] || riskRowsByTab[0]
        },
        activeRiskRow() {
            return this.currentRiskRows[this.activeRiskIndex] || this.currentRiskRows[0]
        },
        isDisposalPage() {
            return this.enterpriseCodeActive && this.activeControl === 'disposal'
        },
        showEnterpriseContent() {
            return this.enterpriseCodeActive && ['overview', 'coding', 'analysis', 'risk'].includes(this.activeControl)
        },
        overviewViewStyle() {
            return this.isMapFullscreen ? { top: '16px', zIndex: 1200 } : {}
        },
        overviewFloatingStyle() {
            return this.isMapFullscreen ? { top: '64px', zIndex: 1200 } : {}
        },
        codingFloatingStyle() {
            return this.isMapFullscreen ? { top: '16px', zIndex: 1200 } : {}
        },
        analysisFloatingStyle() {
            return this.isMapFullscreen ? { top: '16px', zIndex: 1200 } : {}
        },
        firstPanelStyle() {
            if (this.activeControl === 'risk') {
                return { flex: '1 1 auto', height: 'auto', minHeight: 0 }
            }
            const height = this.activeControl === 'overview' ? 300 : (this.activeControl === 'analysis' ? 340 : 330)
            return { flex: `0 0 ${height}px`, height: `${height}px` }
        },
        disposalPageCount() {
            return Math.ceil(this.disposalTotal / this.disposalPageSize) || 1
        }
    },
    watch: {
        isDisposalPage: {
            immediate: true,
            handler() {
                this.syncMapVisibility()
                this.syncPageBackground()
            }
        },
        districtRenderMode: {
            immediate: true,
            handler(mode) {
                if (mode) this.prepareAnalysisDistricts()
                else this.clearAnalysisDistricts()
            }
        },
        activeTab() {
            this.syncMapVisibility()
            this.syncPageBackground()
        }
    },
    created() {
        if (this.$EventBus) {
            this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
            this.$EventBus.$on('screen-map-ready', this.renderAnalysisDistricts)
        }
    },
    activated() {
        if (this.districtRenderMode) this.prepareAnalysisDistricts()
    },
    deactivated() {
        this.clearAnalysisDistricts()
    },
    beforeDestroy() {
        this._analysisDistrictsDestroyed = true
        if (this.$EventBus) {
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
            this.$EventBus.$off('screen-map-ready', this.renderAnalysisDistricts)
            this.$EventBus.$emit('screen-map-visibility', { visible: true })
        }
        this.clearAnalysisDistricts()
        if (this.$route) this.$route.meta.background = ''
    },
    methods: {
        handleRiskTabChange(index) {
            this.activeRiskTab = index
            this.activeRiskIndex = 0
        },
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        },
        syncMapVisibility() {
            if (!this.$EventBus) return
            const visible = !this.isDisposalPage && this.activeTab !== 'product-map'
            this.$EventBus.$emit('screen-map-visibility', { visible })
        },
        syncPageBackground() {
            if (!this.$route) return
            this.$route.meta.background = this.isDisposalPage
                ? disposalBg
                : (this.activeTab === 'product-map' ? productMapBg : '')
        },
        ensureDistrictLabelStyles() {
            if (this._districtLabelStylesInjected || typeof document === 'undefined') return
            this._districtLabelStylesInjected = true
            if (typeof mapService._ensurePoiStyles === 'function') mapService._ensurePoiStyles()
            const style = document.createElement('style')
            style.textContent = '.tdt-label{line-height:normal!important;}'
            document.head.appendChild(style)
        },
        prepareAnalysisDistricts() {
            if (mapService.isReady()) this.renderAnalysisDistricts()
        },
        clearAnalysisDistricts() {
            mapService.clearGroup(ANALYSIS_DISTRICT_GROUP)
        },
        async renderAnalysisDistricts() {
            if (!this.districtRenderMode || this._analysisDistrictsDestroyed) return
            try {
                await mapService.ready()
            } catch (e) {
                return
            }
            if (!this.districtRenderMode || this._analysisDistrictsDestroyed) return

            const T = mapService.getT()
            if (!T || !T.Polygon) return
            this.ensureDistrictLabelStyles()
            this.clearAnalysisDistricts()

            const labelConfigs = []
            ningboGeo.features.forEach(feature => {
                const properties = feature.properties || {}
                const name = String(properties.name || '').replace(/[市区县]$/, '')
                const value = warningByDistrict[name]
                if (!value) return

                const selected = this.districtRenderMode === 'analysis' && name === '慈溪'
                const position = properties.centroid || properties.center
                const labelWidth = selected ? 84 : 72
                if (position && T.Label) labelConfigs.push({ name, value, selected, position, labelWidth })

                const fillColor = warningFillColor(value)
                const polygons = (feature.geometry && feature.geometry.coordinates) || []
                polygons.forEach(polygon => {
                    const rings = polygon.map(ring => ring.map(point => new T.LngLat(point[0], point[1])))
                    if (!rings.length) return
                    mapService.addOverlay(new T.Polygon(rings, {
                        color: '#fff',
                        weight: 1,
                        opacity: 0.95,
                        fillColor,
                        fillOpacity: 0.76
                    }), ANALYSIS_DISTRICT_GROUP)
                })
            })

            labelConfigs.forEach(({ name, value, selected, position, labelWidth }) => {
                const label = new T.Label({
                    text: `<div style="width:${labelWidth}px;text-align:center;pointer-events:none;line-height:1;">
                        <div style="position:relative;display:inline-block;text-align:center;">
                            ${selected ? `<svg width="14" height="14" viewBox="0 0 40 40" style="position:absolute;left:-4px;top:0;transform:translateY(-1px);width:14px;height:14px;">
                                <path d="M20 2C11.7 2 5 8.7 5 17c0 10.5 15 21 15 21s15-10.5 15-21C35 8.7 28.3 2 20 2z" fill="#2b7cf3" stroke="#fff" stroke-width="2.5"/>
                                <circle cx="20" cy="17" r="6" fill="#fff"/>
                            </svg>` : ''}
                            <div style="padding-left:${selected ? '12px' : '0'};color:#000;font-size:12px;font-weight:400;line-height:12px;white-space:nowrap;text-shadow:0 0 3px #fff,0 0 3px #fff,0 1px 2px #fff;">${name}</div>
                            <div style="padding-left:${selected ? '12px' : '0'};margin-top:0;color:#000;font-size:14px;font-weight:700;line-height:14px;text-shadow:0 0 3px #fff,0 0 3px #fff,0 1px 2px #fff;">${value}</div>
                        </div>
                    </div>`,
                    position: new T.LngLat(position[0], position[1]),
                    offset: new T.Point(-labelWidth / 2, -14)
                })
                mapService.addOverlay(label, ANALYSIS_DISTRICT_GROUP)
            })

            mapService.fitBounds(NINGBO_BOUNDS, { padding: [90, 520, 70, 520] })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
