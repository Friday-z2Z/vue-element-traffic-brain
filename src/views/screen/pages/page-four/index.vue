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
            <ScreenPanel class="page-four-disposal__panel" mode="sub" fill>
                <template #title>
                    <span class="page-four-disposal__title">
                        企业预警问题清单
                        <em>预警问题 → 执法派单 → 反馈办结 全流程闭环</em>
                    </span>
                </template>
                <template #extra>
                    <div class="page-four-disposal__actions">
                        <DisposalStatus v-model="disposalStatus" :total="disposalAllRows.length" />
                        <el-button plain size="mini">导出清单</el-button>
                        <el-button type="primary" size="mini">
                            批量推送执法单位{{ disposalSelectedCount ? `（${disposalSelectedCount}）` : '' }}
                        </el-button>
                    </div>
                </template>
                <DisposalStats :items="disposalStats" />
                <DisposalTable
                    :rows="disposalRows"
                    :page="disposalPage"
                    :page-size="disposalPageSize"
                    @selection-change="disposalSelectedCount = $event"
                    @view="handleProfileView"
                />
                <div class="page-four-pagination">
                    <span class="page-four-pagination__info">
                        共 {{ disposalRows.length }} 条 · 第 {{ disposalPage }}/{{ disposalPageCount }} 页 ·
                        已选 <em class="page-four-pagination__count">{{ disposalSelectedCount }}</em> 条
                    </span>
                    <Pagination
                        layout="prev, pager, next"
                        :total="disposalRows.length"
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
            :district="analysisDistrict"
            :warnings="analysisStat.warnings"
            :enterprises="analysisStat.enterprises"
            :style="analysisFloatingStyle"
            @clear="handleAnalysisDistrict('')"
        />
        <RiskFloatingPanel
            v-if="enterpriseCodeActive && activeControl === 'risk'"
            :district="activeRiskDistrict"
            :count="riskMapCount"
            :style="analysisFloatingStyle"
            @clear="activeRiskDistrict = ''"
        />
        <EnterpriseLegend
            v-if="enterpriseCodeActive && activeControl === 'coding'"
            :items="codingLegendItems"
        />
        <DistrictWarningStrip
            v-if="enterpriseCodeActive && activeControl === 'analysis'"
            :active="analysisDistrict"
            :api-rows="districtApiRows"
            @select="handleAnalysisDistrict"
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
                        <MonitoringRankPanel :api-rows="districtRankRows" />
                        <WarningTypePanel :api-rows="bizTypeRows" />
                    </template>
                    <template v-else-if="activeControl === 'risk'">
                        <RiskWarningPanel
                            :type="activeRiskType"
                            :biz="activeRiskBiz"
                            :district="activeRiskDistrict"
                            :active-id="activeRiskRow.id"
                            :all-rows="riskAllRows"
                            :stat="riskOverviewData"
                            @select="activeRiskId = $event"
                            @type-change="handleRiskTypeChange"
                            @biz-change="activeRiskBiz = $event"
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
                            <span class="page-four-panel__note page-four-panel__district-tag">{{ activeRiskRow.bizName }}-{{ activeRiskRow.district }}</span>
                        </template>
                        <EmploymentStatsPanel v-if="activeControl === 'overview'" />
                        <RedEnterprisePanel v-else-if="activeControl === 'coding'" />
                        <FeedbackAnalysisPanel v-else-if="activeControl === 'analysis'" :model="feedbackModel" />
                        <RiskEnterpriseDetailPanel
                            v-else-if="activeControl === 'risk'"
                            :source="activeRiskRow"
                            :extra="riskDetailExtra"
                        />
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
                        <WarningDistrictPanel
                            :active="analysisDistrict"
                            :source="analysisShareData"
                            @select="handleAnalysisDistrict"
                        />
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'analysis'"
                        class="page-four-panel"
                        title="企业预警数排名"
                        fill
                    >
                        <template #extra>
                            <span class="page-four-panel__district-tag">{{ analysisDistrict || '全市' }}近12个月累积</span>
                        </template>
                        <EnterpriseWarningRankPanel :district="analysisDistrict" :api-rows="enterpriseRankRows" />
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
        <EnterpriseProfileDrawer
            :visible="profileVisible"
            :row="profileRow"
            :api-detail="profileDetail"
            @close="profileVisible = false"
            @focus="handleProfileFocus"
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
import EnterpriseControlBar from './components/ControlBar'
import CodingSwitcher from './components/CodingSwitcher'
import CodingOverviewPanel from './components/CodingOverviewPanel'
import CodingFloatingPanel from './components/CodingFloatingPanel'
import AnalysisFloatingPanel from './components/AnalysisFloatingPanel'
import RiskFloatingPanel from './components/RiskFloatingPanel'
import RiskLegend from './components/RiskLegend'
import DistrictWarningStrip from './components/DistrictWarningStrip'
import RedEnterprisePanel from './components/RedEnterprisePanel'
import RedStayRankPanel from './components/RedStayRankPanel'
import RedYellowDistrictPanel from './components/RedYellowDistrictPanel'
import DisposalStats from './components/DisposalStats'
import DisposalStatus from './components/DisposalStatus'
import DisposalTable from './components/DisposalTable'
import EnterpriseProfileDrawer from './components/EnterpriseProfileDrawer'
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
import { riskOverview, riskRows, riskRowsOfType } from './components/RiskWarningPanel/data'
import { disposalRows as disposalDemoRows, disposalStatsOf } from './components/DisposalTable/data'
import { loadEnterpriseProfile, loadPageFourData, loadRiskDetailExtra } from './api'
import { districtStatOf, districtTipOf, shortDistrict, warningByDistrict } from './components/DistrictWarningStrip/data'
const ANALYSIS_DISTRICT_GROUP = 'page-four-analysis-districts'
const ningboGeo = JSON.parse(ningboGeoRaw)
const WARNING_VALUES = Object.values(warningByDistrict)
const WARNING_MIN = Math.min(...WARNING_VALUES)
const WARNING_MAX = Math.max(...WARNING_VALUES)

function warningFillColor(value, min = WARNING_MIN, max = WARNING_MAX) {
    const ratio = (value - min) / (max - min || 1)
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
        DistrictWarningStrip,
        RedEnterprisePanel,
        RedStayRankPanel,
        RedYellowDistrictPanel,
        DisposalStats,
        DisposalStatus,
        DisposalTable,
        EnterpriseProfileDrawer,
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
            activeRiskType: 'qual',
            activeRiskBiz: 'all',
            activeRiskId: '',
            activeRiskDistrict: '',
            analysisDistrict: '',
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
            disposalStatus: 'all',
            disposalPage: 1,
            disposalPageSize: 16,
            disposalSelectedCount: 0,
            // 接口数据：null 表示接口不可用，各组件退回演示数据
            apiModel: null,
            // 「查看画像」抽屉：处置清单行 → 企业画像
            profileVisible: false,
            profileRow: null,
            // 接口装配好的画像详情（null 时抽屉按 row 派生演示数据）
            profileDetail: null,
            // 预警详情面板的接口补充：{ profile, records }
            riskDetailExtra: null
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
            const rows = this.apiModel
                ? this.apiModel.riskRows.filter(row =>
                    row.type === this.activeRiskType &&
                    (this.activeRiskBiz === 'all' || row.biz === this.activeRiskBiz)
                )
                : riskRowsOfType(this.activeRiskType, this.activeRiskBiz)
            if (!this.activeRiskDistrict) return rows
            return rows.filter(row => (row.districtKey || shortDistrict(row.district)) === this.activeRiskDistrict)
        },
        activeRiskRow() {
            const rows = this.currentRiskRows
            const fallback = this.apiModel ? null : riskRowsOfType(this.activeRiskType)[0]
            return rows.find(row => row.id === this.activeRiskId) || rows[0] || fallback || {}
        },
        // 接口下发给子组件的预警数据（null 时子组件用演示数据）
        riskAllRows() {
            return this.apiModel ? this.apiModel.riskRows : null
        },
        riskOverviewData() {
            return (this.apiModel && this.apiModel.riskOverview) || riskOverview
        },
        enterpriseRankRows() {
            return this.apiModel ? this.apiModel.enterpriseRankRows : null
        },
        // 区县排名（统计分析左栏）：接口不可用时为 null，组件退回演示数据
        districtRankRows() {
            return this.apiModel ? this.apiModel.districtRankRows : null
        },
        // 按企业类型预警分布（统计分析左栏）
        bizTypeRows() {
            return this.apiModel ? this.apiModel.bizTypeRows : null
        },
        // 接口的区县口径（底部横条、地图共用）
        districtApiRows() {
            return this.apiModel && this.apiModel.districtRows.length
                ? this.apiModel.districtRows
                : null
        },
        // 预警种类构成 + 注册地划分（接口无数据时返回 null，组件用演示数据）
        analysisShareData() {
            if (!this.apiModel) return null
            const pie = this.apiModel.typeShares
            if (!pie.length) return null
            return {
                pie,
                total: pie.reduce((sum, item) => sum + item.value, 0),
                districts: this.apiModel.districtRows.map(item => ({
                    name: item.name,
                    count: item.enterprises
                }))
            }
        },
        // 区县名 → 预警条数（地图填色、标注、悬浮提示共用；接口无数据时用演示口径）
        districtValueMap() {
            if (!this.apiModel || !this.apiModel.districtRows.length) return warningByDistrict
            return this.apiModel.districtRows.reduce((map, item) => {
                map[item.name] = item.warnings
                return map
            }, {})
        },
        // 区县名 → 涉及企业数（悬浮提示用；null 表示接口不可用）
        districtEnterpriseMap() {
            if (!this.apiModel || !this.apiModel.districtRows.length) return null
            return this.apiModel.districtRows.reduce((map, item) => {
                map[item.name] = item.enterprises
                return map
            }, {})
        },
        // 统计分析地图 pill：全市取十个区县合计，选中区县按该区县口径
        analysisStat() {
            const rows = this.apiModel && this.apiModel.districtRows.length
                ? this.apiModel.districtRows
                : null
            if (!rows) return districtStatOf(this.analysisDistrict)
            if (!this.analysisDistrict) {
                return {
                    district: '全市',
                    warnings: rows.reduce((sum, item) => sum + item.warnings, 0),
                    enterprises: rows.reduce((sum, item) => sum + item.enterprises, 0)
                }
            }
            const hit = rows.find(item => item.name === this.analysisDistrict)
            return {
                district: this.analysisDistrict,
                warnings: hit ? hit.warnings : 0,
                enterprises: hit ? hit.enterprises : 0
            }
        },
        // 风险预警地图 pill：全市取预警总览条数，选中区县按该区县预警条数
        riskMapCount() {
            if (this.apiModel) {
                if (!this.activeRiskDistrict) return this.riskOverviewData.total
                return this.apiModel.riskRows.filter(
                    row => (row.districtKey || shortDistrict(row.district)) === this.activeRiskDistrict
                ).length
            }
            if (!this.activeRiskDistrict) return riskOverview.total
            return riskRows.filter(row => shortDistrict(row.district) === this.activeRiskDistrict).length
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
        disposalAllRows() {
            return this.apiModel ? this.apiModel.disposalRows : disposalDemoRows
        },
        disposalRows() {
            if (this.disposalStatus === 'all') return this.disposalAllRows
            return this.disposalAllRows.filter(row => row.status === this.disposalStatus)
        },
        disposalStats() {
            // 接口返回的统计卡（清单企业按 distribution 企业维度分组条数）
            if (this.apiModel) return this.apiModel.disposalStats
            return disposalStatsOf(this.disposalRows)
        },
        // 反馈情况分析（按承办单位聚合处置记录；null 时组件用演示数据）
        feedbackModel() {
            return this.apiModel ? this.apiModel.feedback : null
        },
        disposalPageCount() {
            return Math.ceil(this.disposalRows.length / this.disposalPageSize) || 1
        }
    },
    watch: {
        isDisposalPage: {
            immediate: true,
            handler(val) {
                // 离开处置页时收起画像抽屉，避免遮罩残留
                if (!val) this.profileVisible = false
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
        },
        disposalStatus() {
            this.disposalPage = 1
            this.disposalSelectedCount = 0
        },
        // 风险预警地图点选区县后重绘填色与选中标记
        activeRiskDistrict() {
            this.$nextTick(this.renderAnalysisDistricts)
        },
        // 选中预警变化时补拉该企业档案与同企业预警记录
        'activeRiskRow.id': {
            immediate: true,
            handler() {
                this.loadRiskDetail()
            }
        }
    },
    created() {
        this.loadApiData()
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
        /**
         * 装载企业智服接口数据（风险预警 / 靶向处置 / 统计分析）
         * 接口不可用或返回空时保持 apiModel = null，页面继续用演示数据渲染。
         */
        async loadApiData() {
            const model = await loadPageFourData().catch(() => null)
            if (!model) return
            this.apiModel = model
            // 数据到位后重绘地图填色与标注
            this.$nextTick(this.renderAnalysisDistricts)
        },
        /** 处置清单「查看画像」：打开企业画像抽屉（对应原型 openDrawer） */
        handleProfileView(row) {
            this.profileRow = row
            this.profileDetail = null
            this.profileVisible = true
            this.loadProfileDetail(row)
        },
        /**
         * 按需拉画像接口（档案 + 赋码历史 + 预警 + 处置记录）
         * 请求期间抽屉先按 row 派生演示数据，接口回来再替换；失败保持演示数据。
         */
        async loadProfileDetail(row) {
            if (!row || !row.enterpriseId) return
            const detail = await loadEnterpriseProfile(row).catch(() => null)
            // 期间用户可能已关闭抽屉或换了企业，避免串数据
            if (!detail || !this.profileVisible || this.profileRow !== row) return
            this.profileDetail = detail
        },
        handleProfileFocus() {
            this.profileVisible = false
            if (this.$message) this.$message.success('已加入重点监管名单')
        },
        /**
         * 预警详情补充：档案 + 同企业预警记录
         * 清单接口不返回嵌套档案，选中某条预警后按 enterpriseId 补拉。
         */
        async loadRiskDetail() {
            const row = this.activeRiskRow
            this.riskDetailExtra = null
            if (!row || !row.enterpriseId) return
            const extra = await loadRiskDetailExtra(row).catch(() => null)
            // 期间用户可能已切换预警，避免把上一条的数据盖上去
            if (!extra || this.activeRiskRow.id !== row.id) return
            this.riskDetailExtra = extra
        },
        handleRiskTypeChange(type) {
            this.activeRiskType = type
            this.activeRiskBiz = 'all'
            this.activeRiskId = ''
        },
        handleAnalysisDistrict(name) {
            this.analysisDistrict = name || ''
            // 放到下一帧重绘：区县方块/底部横条/地图多边形都可能是本次点击的来源，
            // 立刻清空覆盖物会在其自身事件回调里移除自己
            this.$nextTick(this.renderAnalysisDistricts)
        },
        // 地图区县点击：统计分析联动左侧区县排名与右栏构成，风险预警联动预警列表
        handleDistrictPick(name) {
            if (this.districtRenderMode === 'analysis') {
                this.handleAnalysisDistrict(this.analysisDistrict === name ? '' : name)
                return
            }
            if (this.districtRenderMode === 'risk') {
                this.activeRiskDistrict = this.activeRiskDistrict === name ? '' : name
            }
        },
        /**
         * 区县面悬浮提示（对应原型 data-tiph / data-tipb）。
         * 优先跟随光标（事件自带 lnglat），取不到时退回区县中心点。
         */
        showDistrictTip(name, event, fallbackPosition) {
            const tip = { ...districtTipOf(name) }
            const key = shortDistrict(name)
            const hasApi = !!this.districtEnterpriseMap
            // 接口有区县口径时以接口为准
            const apiValue = this.districtValueMap[key]
            if (apiValue !== undefined) tip.warnings = apiValue
            if (hasApi) {
                const enterprises = this.districtEnterpriseMap[key]
                tip.enterprises = enterprises === undefined ? '—' : enterprises
            }
            const rows = [
                `<div class="map-mini-tip__row"><span>企业数</span><b>${tip.enterprises}</b></div>`,
                // 「产业企业」接口没有对应指标，接口模式下不展示
                hasApi ? '' : `<div class="map-mini-tip__row"><span>产业企业</span><b>${tip.industry}</b></div>`,
                `<div class="map-mini-tip__row"><span>预警数</span><b>${tip.warnings}</b></div>`
            ].join('')
            const html = `<div class="map-mini-tip__title">${tip.district}</div>${rows}`
            const lnglat = event && event.lnglat
            const point = lnglat
                ? { lng: lnglat.getLng(), lat: lnglat.getLat() }
                : (fallbackPosition
                    ? { lng: fallbackPosition[0], lat: fallbackPosition[1] }
                    : null)
            if (!point) return
            mapService.showPoiFloat(
                { ...point, tooltip: html, tooltipClass: 'map-poi-tooltip--mini' },
                { iconSize: 0, iconShape: 'dot' }
            )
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
            // 覆盖物被清空时提示框不会收到 mouseout，需主动收起
            mapService.hidePoiFloat()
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
            const values = Object.values(this.districtValueMap)
            const fillMin = values.length ? Math.min(...values) : 0
            const fillMax = values.length ? Math.max(...values) : 1
            const pickedDistrict = shortDistrict(
                this.districtRenderMode === 'analysis' ? this.analysisDistrict : this.activeRiskDistrict
            )
            ningboGeo.features.forEach(feature => {
                const properties = feature.properties || {}
                const name = String(properties.name || '').replace(/[市区县]$/, '')
                const value = this.districtValueMap[name]
                if (!value) return

                const selected = !!pickedDistrict && name === pickedDistrict
                const position = properties.centroid || properties.center
                const labelWidth = selected ? 84 : 72
                if (position && T.Label) labelConfigs.push({ name, value, selected, position, labelWidth })

                const fillColor = warningFillColor(value, fillMin, fillMax)
                const polygons = (feature.geometry && feature.geometry.coordinates) || []
                polygons.forEach(polygon => {
                    const rings = polygon.map(ring => ring.map(point => new T.LngLat(point[0], point[1])))
                    if (!rings.length) return
                    const overlay = new T.Polygon(rings, {
                        color: '#fff',
                        weight: 1,
                        opacity: 0.95,
                        fillColor,
                        fillOpacity: 0.76
                    })
                    overlay.addEventListener('click', () => this.handleDistrictPick(name))
                    // 悬浮提示：区县名 + 企业数 / 产业企业 / 预警数（与原型 data-tiph 一致）
                    overlay.addEventListener('mouseover', e => this.showDistrictTip(name, e, position))
                    overlay.addEventListener('mousemove', e => {
                        const lnglat = e && e.lnglat
                        if (lnglat) mapService.movePoiFloat(lnglat.getLng(), lnglat.getLat())
                    })
                    overlay.addEventListener('mouseout', () => mapService.hidePoiFloat())
                    mapService.addOverlay(overlay, ANALYSIS_DISTRICT_GROUP)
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
