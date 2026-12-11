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
                        <el-button plain @click="handleExportWarnings">导出清单</el-button>
                        <el-button type="primary" @click="handleBatchDispatch">批量推送执法单位</el-button>
                    </div>
                </template>
                <DisposalStats :items="disposalStats" />
                <DisposalStatus
                    v-model="disposalStatus"
                    :total="disposalAllRows.length"
                    :counts="disposalStatusCounts"
                />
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
            :label="activeCodingMeta ? activeCodingMeta.label : ''"
            :count="codingCount"
            :style="codingFloatingStyle"
        />
        <AnalysisFloatingPanel
            v-if="enterpriseCodeActive && activeControl === 'analysis'"
            :district="analysisDistrict"
            :warnings="analysisStat.warnings"
            :enterprises="analysisStat.enterprises"
            :style="analysisFloatingStyle"
        />
        <RiskFloatingPanel
            v-if="enterpriseCodeActive && activeControl === 'risk'"
            :district="activeRiskDistrict"
            :count="riskMapCount"
            :style="analysisFloatingStyle"
        />
        <EnterpriseLegend
            v-if="enterpriseCodeActive && activeControl === 'coding'"
            :items="codingLegend"
            :max-value="codingMaxDistrictValue"
        />
        <AnalysisLegend
            v-if="enterpriseCodeActive && activeControl === 'analysis'"
            :rows="analysisLegendRows"
            :max-value="analysisLegendMax"
        />
        <RiskLegend
            v-if="enterpriseCodeActive && activeControl === 'risk'"
            :max-value="riskMaxDistrictValue"
        />
        <template v-if="enterpriseCodeActive && activeControl === 'overview'">
            <Segmenter
                v-model="activeOverviewView"
                class="page-four-overview-view"
                :style="overviewViewStyle"
                :options="overviewViewOptions"
            />
            <OverviewFloatingPanel
                :items="overviewFloatingItems"
                :style="overviewFloatingStyle"
            />
            <EnterpriseLegend :items="overviewLegend" :max-value="overviewMaxDistrictValue" />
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
                        <CoreInsightPanel :data="overviewInsight" />
                        <DistrictDistributionPanel :rows="overviewDistrictRows" />
                        <EnterpriseTypePanel :data="overviewEnterpriseTypes" />
                    </template>
                    <template v-else-if="activeControl === 'coding'">
                        <CodingSwitcher v-model="activeCoding" :options="codingOptions" />
                        <CodingOverviewPanel class="page-four-panel--coding" :data="codingOverviewData" />
                        <CodingTrendPanel class="page-four-panel--trend" :data="codingTrendData" />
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
                            @tab-change="handleRiskTypeChange"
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
                        <EmploymentStatsPanel v-if="activeControl === 'overview'" :data="overviewEmployment" />
                        <RedEnterprisePanel
                            v-else-if="activeControl === 'coding'"
                            :rows="redEnterpriseRows"
                            @view="handleRedRowView"
                        />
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
                            <span class="page-four-panel__district-tag">{{ analysisDistrictLabel }}</span>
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
                            <span class="page-four-panel__district-tag">{{ analysisRankScopeLabel }}近12个月累积</span>
                        </template>
                        <EnterpriseWarningRankPanel
                            :district="analysisDistrict"
                            :api-rows="enterpriseRankRows"
                            @view="handleWarningRankView"
                        />
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'coding'"
                        class="page-four-panel page-four-panel--stay-rank"
                        title="红码停留时长排行"
                    >
                        <RedStayRankPanel :rows="redStayRows" @view="handleRedRowView" />
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'coding'"
                        class="page-four-panel page-four-panel--district"
                        title="红黄码区县分布"
                    >
                        <template #extra>
                            <span class="page-four-panel__note">按注册地</span>
                        </template>
                        <RedYellowDistrictPanel :rows="redYellowDistrictRows" />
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
                        <KeyEnterprisePanel :rows="keyEnterpriseRows" @view="handleKeyEnterpriseView" />
                    </ScreenPanel>
                    <ScreenPanel
                        v-if="activeControl === 'overview'"
                        class="page-four-panel page-four-panel--scale"
                        title="企业规模构成"
                    >
                        <template #extra>
                            <span class="page-four-panel__note">按注册资本</span>
                        </template>
                        <EnterpriseScalePanel :data="overviewScale" />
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
import { industryOptions, defaultIndustry, industryQueryOf } from './industry'
import { controlTabs, defaultControl } from './controlBar'
import { defaultCoding } from './coding'
import { overviewViewOptions, defaultOverviewView } from './overviewViews'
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
import {
    loadAnalysisView,
    loadDisposalRows,
    loadDisposalView,
    loadEnterpriseProfile,
    loadRiskDetailExtra,
    loadRiskView
} from './api'
import { emptyIndustryOverview, loadCodingCodeOverview as fetchCodingCodeOverview, loadCodingView, loadIndustryOverview, loadOverviewView } from './api/overview'
import { batchDispatchEnterpriseWarnings, exportEnterpriseWarnings } from '@/api/enterprise'
import { shortDistrict } from './components/DistrictWarningStrip/data'
import { CODE_COLOR_HEX, fullDistrict } from './api/enums'
const ANALYSIS_DISTRICT_GROUP = 'page-four-analysis-districts'
// 企业点位单独成组：切换视图 / 码类时只重绘点位，不动区县面
const ENTERPRISE_POINT_GROUP = 'page-four-enterprise-points'
const ningboGeo = JSON.parse(ningboGeoRaw)

function warningFillColor(value, min, max) {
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
        AnalysisLegend,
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
            // 码类分类由接口返回（codeType 维度或档案清单聚合），接口无数据时为空
            codingOptions: [],
            activeOverviewView: defaultOverviewView,
            overviewViewOptions,
            // 地图选中区县：统揽页 / 赋码页各自独立，与风险预警、统计分析互不影响
            overviewDistrict: '',
            codingDistrict: '',
            isMapFullscreen: false,
            disposalStatus: 'all',
            // 服务端状态筛选结果（null 表示当前状态未拉取，退回本地过滤已加载清单）
            serverDisposalRows: null,
            disposalPage: 1,
            disposalPageSize: 16,
            disposalSelectedCount: 0,
            // 接口数据：null 表示接口不可用，各组件显示空态
            apiModel: null,
            // 企业数据统揽 / 企业赋码的接口数据（null 表示接口不可用）
            overviewModel: null,
            codingModel: null,
            // 当前码体系的接口总览（含整改完成率/待复核，切码体系时重新请求）
            codingCodeOverview: null,
            // 当前码体系的地图码色图例（红黄蓝绿家数，与总览/点位同口径）
            codingCodeLegend: [],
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
            // hidden 的二级页先不展示（如暂无内容的「服务与扩容」）
            return tabs.filter(tab => !tab.hidden).map(({ key, label }) => ({ key, label }))
        },
        currentTab() {
            return tabs.find(tab => tab.key === this.activeTab) || tabs[0]
        },
        enterpriseCodeActive() {
            return this.activeTab === 'enterprise-governance-code'
        },
        /**
         * 地图区县渲染模式：
         *   analysis / risk → 按预警数填色（原有口径）
         *   overview / coding → 按企业数填色（统揽页、赋码页）
         *   其余 → 不渲染区县面
         */
        districtRenderMode() {
            if (!this.enterpriseCodeActive) return ''
            if (this.activeControl === 'analysis') return 'analysis'
            if (this.activeControl === 'risk') return 'risk'
            if (this.activeControl === 'overview') return 'overview'
            if (this.activeControl === 'coding') return 'coding'
            return ''
        },
        /** 预警数口径的两种模式 */
        isWarningMapMode() {
            return this.districtRenderMode === 'analysis' || this.districtRenderMode === 'risk'
        },
        /* ---------------- 企业数据统揽 ---------------- */
        overviewData() {
            return (this.overviewModel && this.overviewModel.overview) || null
        },
        overviewInsight() {
            return this.overviewData ? this.overviewData.insight : null
        },
        overviewDistrictRows() {
            return (this.overviewData && this.overviewData.districtRows) || []
        },
        overviewEnterpriseTypes() {
            return this.overviewData ? this.overviewData.enterpriseTypes : null
        },
        overviewScale() {
            return this.overviewData ? this.overviewData.scale : null
        },
        overviewEmployment() {
            return this.overviewData ? this.overviewData.employment : null
        },
        keyEnterpriseRows() {
            return (this.overviewData && this.overviewData.keyEnterprises) || []
        },
        overviewLegend() {
            return (this.overviewData && this.overviewData.legend) || []
        },
        // 地图浮层：企业数量 / 企业类型 / 风险分布
        overviewFloatingItems() {
            const floating = this.overviewData && this.overviewData.floating
            if (!floating) return []
            return floating[this.activeOverviewView] || []
        },
        overviewScope() {
            return this.overviewDistrict ? fullDistrict(this.overviewDistrict) : '全市'
        },
        /* ---------------- 企业赋码 ---------------- */
        codingData() {
            return (this.codingModel && this.codingModel.coding) || null
        },
        codingLegend() {
            // 优先当前码体系口径：图例与上方「当前码体系 N 家」、地图点位必须一致。
            // 未拿到按码体系数据时才退回全量图例（接口不可用时的兜底）。
            if (this.codingCodeLegend.length) return this.codingCodeLegend
            return (this.codingData && this.codingData.legend) || []
        },
        // 当前码类的赋码总览：优先按码体系请求的接口口径（含整改完成率/待复核），
        // 其次码类聚合，最后退回接口总口径
        codingOverviewData() {
            const data = this.codingData
            if (!data) return null
            if (this.codingCodeOverview) return this.codingCodeOverview
            const byCode = data.overviewByCode || {}
            return byCode[this.activeCoding] || data.overview || null
        },
        codingTrendData() {
            return this.codingData ? this.codingData.trend : null
        },
        /**
         * 红码企业清单 / 停留排行：跟着当前码类切换（原型按 codeKey 过滤）。
         * 档案里没有 codeType 时无法过滤，退回全部红码企业，避免面板空掉。
         */
        redEnterpriseRows() {
            const rows = (this.codingData && this.codingData.redEnterprises) || []
            return this.filterByCodeType(rows)
        },
        redStayRows() {
            const rows = (this.codingData && this.codingData.stayRows) || []
            return this.filterByCodeType(rows)
        },
        redYellowDistrictRows() {
            return (this.codingData && this.codingData.districts) || []
        },
        codingDistrictRows() {
            return (this.codingData && this.codingData.districtRows) || []
        },
        // 图例「区县企业数」色阶的上限
        overviewMaxDistrictValue() {
            const values = this.overviewDistrictRows.map(item => Number(item.value) || 0)
            return values.length ? Math.max(...values) : ''
        },
        codingMaxDistrictValue() {
            const values = this.codingDistrictRows.map(item => Number(item.value) || 0)
            return values.length ? Math.max(...values) : ''
        },
        activeCodingMeta() {
            return this.codingOptions.find(item => item.value === this.activeCoding) || null
        },
        codingScope() {
            return this.codingDistrict ? fullDistrict(this.codingDistrict) : '全市'
        },
        codingCount() {
            return this.activeCodingMeta ? this.activeCodingMeta.count : '-'
        },
        /* ---------------- 地图数据源 ---------------- */
        // 地图填色、标注、悬浮提示取哪套数字：预警模式用预警数，统揽/赋码用企业数
        mapDistrictValues() {
            const mode = this.districtRenderMode
            if (mode === 'analysis' || mode === 'risk') return this.districtValueMap
            if (mode === 'overview') return (this.overviewData && this.overviewData.districtValueMap) || {}
            if (mode === 'coding') return (this.codingData && this.codingData.districtValueMap) || {}
            return {}
        },
        /** 区县悬浮提示的分区县指标（企业数 / 预警数）；预警页走另一套口径 */
        districtTipMapOf() {
            const mode = this.districtRenderMode
            if (mode === 'overview') return (this.overviewData && this.overviewData.districtTipMap) || null
            if (mode === 'coding') return (this.codingData && this.codingData.districtTipMap) || null
            return null
        },
        // 风险预警图例「预警数」色阶上限
        riskMaxDistrictValue() {
            const values = Object.values(this.districtValueMap || {})
            return values.length ? Math.max(...values) : ''
        },
        // 当前选中的区县（四种模式各自独立）
        mapPickedDistrict() {
            const mode = this.districtRenderMode
            if (mode === 'analysis') return this.analysisDistrict
            if (mode === 'risk') return this.activeRiskDistrict
            if (mode === 'overview') return this.overviewDistrict
            if (mode === 'coding') return this.codingDistrict
            return ''
        },
        /** 企业类型视图下点位的分类配色（与「企业类型占比」同色） */
        overviewTypeColors() {
            const types = (this.overviewData && this.overviewData.enterpriseTypes && this.overviewData.enterpriseTypes.types) || []
            return types.reduce((map, item) => {
                map[item.name] = item.color
                return map
            }, {})
        },
        /**
         * 当前地图要撒的企业点位（对应原型 mapSVG 的 dots）
         *   统揽页：按选中区县过滤；风险分布视图只留非绿码；企业类型视图按分类上色
         *   赋码页：按当前码类 + 选中区县过滤，红码点放大
         */
        mapPoints() {
            const mode = this.districtRenderMode
            const picked = shortDistrict(this.mapPickedDistrict)

            if (mode === 'overview') {
                const points = (this.overviewData && this.overviewData.points) || []
                const view = this.activeOverviewView
                return points
                    .filter(point => !picked || point.districtKey === picked)
                    // 风险分布视图只留非绿码（原型：p.e.color !== 'green'，码色缺失的仍保留）
                    .filter(point => view !== 'risk' || point.codeColor !== 'green')
                    .map(point => ({
                        ...point,
                        dotColor: view === 'type'
                            ? (this.overviewTypeColors[point.typeLabel] || CODE_COLOR_HEX.blue)
                            : (CODE_COLOR_HEX[point.codeColor] || CODE_COLOR_HEX.blue),
                        dotSize: 7
                    }))
            }

            if (mode === 'coding') {
                const points = (this.codingData && this.codingData.points) || []
                // 档案里没有 codeType 时无法按码类过滤，退回全部点位（不空图）
                const byCode = points.filter(point => !this.activeCoding || point.codeType === this.activeCoding)
                const list = byCode.length || !this.activeCoding ? byCode : points
                return list
                    .filter(point => !picked || point.districtKey === picked)
                    .map(point => ({
                        ...point,
                        dotColor: CODE_COLOR_HEX[point.codeColor] || CODE_COLOR_HEX.blue,
                        // 原型：红码点 5.0，其余 3.5（直径约 10 / 7）
                        dotSize: point.codeColor === 'red' ? 10 : 7
                    }))
            }

            return []
        },
        currentRiskRows() {
            const all = (this.apiModel && this.apiModel.riskRows) || []
            const rows = all.filter(row =>
                row.type === this.activeRiskType &&
                (this.activeRiskBiz === 'all' || row.biz === this.activeRiskBiz)
            )
            if (!this.activeRiskDistrict) return rows
            return rows.filter(row => (row.districtKey || shortDistrict(row.district)) === this.activeRiskDistrict)
        },
        activeRiskRow() {
            const rows = this.currentRiskRows
            return rows.find(row => row.id === this.activeRiskId) || rows[0] || {}
        },
        // 接口下发给子组件的预警数据（无数据时为空数组，组件显示空态）
        riskAllRows() {
            return (this.apiModel && this.apiModel.riskRows) || []
        },
        riskOverviewData() {
            return (this.apiModel && this.apiModel.riskOverview) || null
        },
        enterpriseRankRows() {
            return (this.apiModel && this.apiModel.enterpriseRankRows) || []
        },
        // 区县排名（统计分析左栏）
        districtRankRows() {
            return (this.apiModel && this.apiModel.districtRankRows) || []
        },
        // 按企业类型预警分布（统计分析左栏）
        bizTypeRows() {
            return (this.apiModel && this.apiModel.bizTypeRows) || []
        },
        // 接口的区县口径（底部横条、地图共用）
        districtApiRows() {
            return (this.apiModel && this.apiModel.districtRows) || []
        },
        // 统计分析页图例（区县预警数）：接口行 → AnalysisLegend 的 { name, value }
        analysisLegendRows() {
            return (this.districtApiRows || [])
                .map(item => {
                    const raw = item.value != null ? item.value : (item.warnings != null ? item.warnings : item.count)
                    return { name: item.name || item.label || '', value: Number(raw) || 0 }
                })
                .filter(item => item.name)
        },
        analysisLegendMax() {
            return this.analysisLegendRows.reduce((max, item) => Math.max(max, item.value), 0)
        },
        // 注册地划分面板右上角标签：未选区县显「默认全市」，选中后显区县全名
        analysisDistrictLabel() {
            return this.analysisDistrict ? fullDistrict(this.analysisDistrict) : '默认全市'
        },
        // 企业预警数排名面板标题的范围：全市 / 区县全名
        analysisRankScopeLabel() {
            return this.analysisDistrict ? fullDistrict(this.analysisDistrict) : '全市'
        },
        // 预警种类构成 + 注册地划分（接口无数据时返回 null，组件用演示数据）
        analysisShareData() {
            if (!this.apiModel) return null
            // 切 tab 瞬间 apiModel 可能还是其他视图的模型（无这两个字段），兜底避免渲染崩溃
            const pie = this.apiModel.typeShares || []
            if (!pie.length) return null
            const modelDistricts = this.apiModel.districtRows || []
            return {
                pie,
                total: pie.reduce((sum, item) => sum + item.value, 0),
                districts: modelDistricts.map(item => ({
                    name: item.name,
                    count: item.enterprises
                }))
            }
        },
        // 区县名 → 预警条数（地图填色、标注、悬浮提示共用；无数据时不填色）
        districtValueMap() {
            const rows = (this.apiModel && this.apiModel.districtRows) || []
            return rows.reduce((map, item) => {
                map[item.name] = item.warnings
                return map
            }, {})
        },
        // 区县名 → 涉及企业数（悬浮提示用）
        districtEnterpriseMap() {
            const rows = (this.apiModel && this.apiModel.districtRows) || []
            if (!rows.length) return null
            return rows.reduce((map, item) => {
                map[item.name] = item.enterprises
                return map
            }, {})
        },
        // 区县名 → 产业企业数（A39：distribution.regionCode[].industryEnterpriseCount）
        districtIndustryMap() {
            const rows = (this.apiModel && this.apiModel.districtRows) || []
            if (!rows.length) return null
            return rows.reduce((map, item) => {
                map[item.name] = item.industry
                return map
            }, {})
        },
        // 统计分析地图 pill：全市取十个区县合计，选中区县按该区县口径
        analysisStat() {
            const rows = (this.apiModel && this.apiModel.districtRows) || []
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
            const rows = (this.apiModel && this.apiModel.riskRows) || []
            if (!this.activeRiskDistrict) {
                // analysis 等视图的模型没有 riskOverview，切 tab 瞬间要兜底
                const overview = (this.apiModel && this.apiModel.riskOverview) || {}
                return overview.total || 0
            }
            return rows.filter(
                row => (row.districtKey || shortDistrict(row.district)) === this.activeRiskDistrict
            ).length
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
            // 全量行（「全部 N」标签口径，不随状态筛选变化）
            return (this.apiModel && this.apiModel.disposalRows) || []
        },
        disposalRows() {
            // 状态筛选：优先用服务端（status 参数在数据库执行）结果，匹配当前状态才生效
            const server = this.serverDisposalRows
            if (server && server.status === this.disposalStatus) return server.rows
            if (this.disposalStatus === 'all') return this.disposalAllRows
            // 兜底按状态码过滤（status 是中文文案，statusCode 才是接口值）
            const code = this.disposalStatus === 'done' ? 'closed' : this.disposalStatus
            return this.disposalAllRows.filter(row => row.statusCode === code)
        },
        disposalStats() {
            // 接口返回的统计卡；切 tab 瞬间 apiModel 可能是其他视图的模型（无该字段），兜底空数组
            return (this.apiModel && this.apiModel.disposalStats) || []
        },
        disposalStatusCounts() {
            // 状态筛选条上各状态的条数：与「全部 N」同源（同一份行数据），保证三个状态加起来对得上总数
            const counts = { pending: 0, dispatched: 0, done: 0 }
            this.disposalAllRows.forEach(row => {
                const code = row.statusCode || ''
                if (code === 'pending') counts.pending += 1
                else if (code === 'dispatched') counts.dispatched += 1
                else if (code === 'closed' || code === 'done') counts.done += 1
            })
            return counts
        },
        // 反馈情况分析（按承办单位聚合处置记录；null 时组件用演示数据）
        feedbackModel() {
            return (this.apiModel && this.apiModel.feedback) || null
        },
        /**
         * 画像 / 预警详情请求用的批次版本号：
         * 各视图独立装载后 apiModel 可能还没拉过，按已加载的视图依次取
         */
        viewDataVersion() {
            return (this.apiModel && this.apiModel.dataVersion) ||
                (this.overviewModel && this.overviewModel.dataVersion) ||
                (this.codingModel && this.codingModel.dataVersion) ||
                ''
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
            // 切回「企业智治码」时按当前 type 补拉一次（在别的二级页停留期间不发请求）
            if (this.enterpriseCodeActive) this.loadViewData(this.activeControl)
        },
        // 底部 type 切换：切到哪个视图只拉该视图自己的接口
        activeControl: {
            immediate: true,
            handler(control) {
                if (!this.enterpriseCodeActive) return
                this.loadViewData(control)
            }
        },
        disposalStatus() {
            this.disposalPage = 1
            this.disposalSelectedCount = 0
            // 状态筛选传接口 status 参数（数据库执行），失败保持现有行
            this.reloadDisposalRows()
        },
        // 风险预警地图点选区县后重绘填色与选中标记
        activeRiskDistrict() {
            this.$nextTick(this.renderAnalysisDistricts)
        },
        // 统揽页 / 赋码页选中区县后重绘
        overviewDistrict() {
            this.$nextTick(this.renderAnalysisDistricts)
        },
        codingDistrict() {
            this.$nextTick(this.renderAnalysisDistricts)
        },
        // 左上行业切换：统揽页按 industryCode 重新取数（点点位/区县面随数据重绘）
        activeIndustry() {
            this.reloadIndustryOverview()
        },
        // 统揽视图切换（企业数量 / 企业类型 / 风险分布）只换点位配色，区县面不重绘
        activeOverviewView() {
            this.$nextTick(this.renderEnterprisePoints)
        },
        // 赋码页切换码类：点位按码类过滤，指标卡按码体系重新取数
        activeCoding() {
            this.$nextTick(this.renderEnterprisePoints)
            this.loadCodingCodeOverview()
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
        // 数据装载交给 activeControl 的 watch（immediate）：
        // 切到哪个 type 只请求该 type 自己的接口，出问题好定位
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
         * 按当前 type 装载数据：切到哪个视图只请求该视图自己的接口
         * @param {string} control overview | coding | risk | disposal | analysis
         */
        loadViewData(control) {
            if (control === 'overview') return this.loadOverviewData()
            if (control === 'coding') return this.loadCodingData()
            if (control === 'risk') return this.loadRiskData()
            if (control === 'disposal') return this.loadDisposalData()
            if (control === 'analysis') return this.loadAnalysisData()
            return null
        },
        /**
         * 企业数据统揽：overview + profiles（带左上行业筛选）
         * 接口不可用或返回空时保持 null，子页显示空态（不回填演示数据）。
         */
        async loadOverviewData() {
            // 左上行业是默认选中项，进入统揽页就按它取数
            // （行业 query 由 industry.js 给出：industryCode 或 businessType，2026-12-10 实测口径）
            const model = await loadOverviewView(industryQueryOf(this.activeIndustry)).catch(() => null)
            if (!model) return
            this.overviewModel = model
            // 数据到位后重绘地图填色与标注
            this.$nextTick(this.renderAnalysisDistricts)
        },
        /**
         * 企业赋码：codes/overview + profiles（不受左上行业影响）
         * 接口不可用或返回空时保持 null，子页显示空态。
         */
        async loadCodingData() {
            const model = await loadCodingView().catch(() => null)
            if (!model) return
            this.codingModel = model
            // 码类分类由接口返回，默认选中第一项
            const options = (model.coding && model.coding.options) || []
            if (options.length) {
                this.codingOptions = options
                if (!options.some(item => item.value === this.activeCoding)) {
                    this.activeCoding = options[0].value
                }
            }
            // 当前码体系的指标（整改完成率 / 待复核）需要带 codeType 单独取
            this.loadCodingCodeOverview()
            this.$nextTick(this.renderAnalysisDistricts)
        },
        /**
         * 按当前码体系取赋码总览（含整改完成率 / 待复核 / 平均滞留）。
         * 快速切换码类时丢弃过期响应，避免旧码类的指标覆盖新的。
         */
        async loadCodingCodeOverview() {
            const codeType = this.activeCoding
            if (!codeType) return
            // 先清空，避免切换瞬间图例还显示上一个码体系的家数
            this.codingCodeLegend = []
            const model = await fetchCodingCodeOverview(codeType).catch(() => null)
            if (this.activeCoding !== codeType) return
            this.codingCodeOverview = model ? model.overview : null
            this.codingCodeLegend = (model && model.legend) || []
        },
        /**
         * 企业风险预警：warnings/overview + warnings 清单
         * 只覆盖本视图字段，不影响已加载的其他视图数据。
         */
        async loadRiskData() {
            const model = await loadRiskView().catch(() => null)
            if (!model) return
            this.apiModel = { ...(this.apiModel || {}), ...model }
            this.$nextTick(this.renderAnalysisDistricts)
        },
        /**
         * 靶向处置：disposals/overview + warnings 清单
         */
        async loadDisposalData() {
            const model = await loadDisposalView().catch(() => null)
            if (!model) return
            this.apiModel = { ...(this.apiModel || {}), ...model }
            // 新批次数据到位后，服务端筛选结果作废
            this.serverDisposalRows = null
            this.$nextTick(this.renderAnalysisDistricts)
        },
        /**
         * 统计分析：warnings/overview（含三种预警类型筛选）+ disposals 总览与记录
         */
        async loadAnalysisData() {
            const model = await loadAnalysisView().catch(() => null)
            if (!model) return
            this.apiModel = { ...(this.apiModel || {}), ...model }
            this.$nextTick(this.renderAnalysisDistricts)
        },
        /**
         * 处置状态筛选走服务端（status 参数，数据库执行）：
         * 带当前批次 dataVersion 重查预警清单，失败保持现有行退回本地过滤。
         */
        async reloadDisposalRows() {
            const version = this.viewDataVersion
            const rows = await loadDisposalRows(this.disposalStatus, version ? { dataVersion: version } : {})
                .catch(() => null)
            if (!rows) return
            this.serverDisposalRows = { status: this.disposalStatus, rows: rows.disposalRows }
        },
        /**
         * 导出当前筛选的预警清单（后端 2026-12-10 新增 GET warnings/export，UTF-8 CSV）。
         * 筛选参数与页面处置状态一致：状态 + 当前批次 dataVersion。
         */
        async handleExportWarnings() {
            const version = this.viewDataVersion
            const params = version ? { dataVersion: version } : {}
            if (this.disposalStatus && this.disposalStatus !== 'all') {
                params.status = this.disposalStatus === 'done' ? 'closed' : this.disposalStatus
            }
            try {
                const res = await exportEnterpriseWarnings(params)
                const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8' })
                const url = window.URL.createObjectURL(blob)
                const link = document.createElement('a')
                const now = new Date()
                const stamp = [
                    now.getFullYear(),
                    String(now.getMonth() + 1).padStart(2, '0'),
                    String(now.getDate()).padStart(2, '0')
                ].join('')
                link.href = url
                link.download = `企业预警问题清单_${stamp}.csv`
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
                window.URL.revokeObjectURL(url)
                this.$message.success('清单已导出')
            } catch (error) {
                this.$message.error((error && error.message) || '导出失败，请稍后重试')
            }
        },
        /**
         * 批量推送执法单位（后端 2026-12-10 新增 POST warnings/batch-dispatch）。
         * 当前清单按行内责任单位分组逐批推送（接口一次接收一个责任单位，
         * 一次最多 100 条）；责任人取行内 responsiblePerson，操作人取登录用户姓名。
         * requestId 每批生成一次，失败重试沿用同一批次的 requestId（幂等约定）。
         */
        async handleBatchDispatch() {
            const rows = this.disposalRows.filter(row => row.id && row.unit)
            if (!rows.length) {
                this.$message.warning('当前清单没有可推送的预警（需有责任单位）')
                return
            }
            // 按责任单位分组
            const groups = []
            const groupMap = {}
            rows.forEach(row => {
                const key = row.unit
                if (!groupMap[key]) {
                    groupMap[key] = { unit: row.unit, person: '', ids: [] }
                    groups.push(groupMap[key])
                }
                if (!groupMap[key].person && row.responsiblePerson) {
                    groupMap[key].person = row.responsiblePerson
                }
                groupMap[key].ids.push(row.id)
            })

            const unitNames = groups.map(group => group.unit).join('、')
            const confirmed = await this.$confirm(
                `将把当前清单 ${rows.length} 条预警按责任单位推送（共 ${groups.length} 个单位：${unitNames}），是否继续？`,
                '批量推送执法单位',
                { type: 'warning', confirmButtonText: '推送', cancelButtonText: '取消' }
            ).catch(() => false)
            if (!confirmed) return

            const userInfo = (this.$store && this.$store.state.user && this.$store.state.user.userInfo) || {}
            const operatorName = userInfo.realName || userInfo.nickname || userInfo.username || '企业智服操作员'
            const version = this.viewDataVersion
            const stamp = Date.now()
            const failed = []
            let dispatched = 0

            // eslint-disable-next-line no-restricted-syntax
            for (let index = 0; index < groups.length; index += 1) {
                const group = groups[index]
                const payload = {
                    // 同一批次重试沿用同一 requestId（后端幂等约定）
                    requestId: `batch-dispatch-${stamp}-${index}`,
                    warningIds: group.ids.slice(0, 100),
                    operatorName,
                    responsibleUnit: group.unit
                }
                if (group.person) payload.responsiblePerson = group.person
                if (version) payload.dataVersion = version
                // eslint-disable-next-line no-await-in-loop
                const res = await batchDispatchEnterpriseWarnings(payload).catch(() => null)
                if (res && res.data) {
                    dispatched += group.ids.length
                } else {
                    failed.push(group.unit)
                }
            }

            if (failed.length) {
                this.$message.error(`推送完成：成功 ${dispatched} 条；失败单位：${failed.join('、')}，可重试`)
                // 失败单位保留同一 requestId 以便重试幂等
                this._lastDispatchFailed = groups.filter(group => failed.indexOf(group.unit) > -1)
            } else {
                this.$message.success(`已推送 ${dispatched} 条预警至 ${groups.length} 个执法单位`)
                // 推送成功后刷新清单（状态已变化）
                this.reloadDisposalRows()
            }
        },
        /**
         * 切换左上行业（公路 / 运输 / 港航 / 机动车 / 交建）→ 重装统揽面板
         *
         * 接口口径（2026-12-10 实测）：overview 不接受行业参数，改用
         * codes/overview?query（与 profiles 同一 dataset：当前档案快照）+ profiles?query 重算，
         * query 由 industry.js 给出（公路/港航=industryCode，运输/机动车/交建=businessType）。
         * 只换统揽数据，赋码页不受影响；快速连点用序号丢弃过期响应。
         */
        async reloadIndustryOverview() {
            const code = this.activeIndustry
            if (!code) return
            // 首屏还没回来时直接重装统揽（会把当前行业带进去）
            if (!this.overviewModel) {
                this.loadOverviewData()
                return
            }
            const seq = (this._industrySeq = (this._industrySeq || 0) + 1)
            const scope = this.overviewModel.scope || {}
            const data = await loadIndustryOverview(industryQueryOf(code), scope).catch(() => null)
            // 期间又切了别的行业：丢弃这次结果
            if (seq !== this._industrySeq) return
            // 接口不可用 → 空态，避免沿用上一个行业的数字
            this.overviewModel = {
                ...this.overviewModel,
                overview: data || emptyIndustryOverview(),
                industryCode: code
            }
            this.$nextTick(this.renderAnalysisDistricts)
        },
        /** 按当前码类过滤清单行；过滤后为空时退回全部（档案缺 codeType 的情况） */
        filterByCodeType(rows) {
            if (!this.activeCoding || !rows.length) return rows
            const hit = rows.filter(row => row.codeType === this.activeCoding)
            return hit.length ? hit : rows
        },
        /** 红码清单 / 停留排行点击 → 打开企业画像 */
        handleRedRowView(item) {
            this.handleProfileView({
                enterpriseId: item.enterpriseId,
                name: item.name,
                code: '红码',
                tone: 'red'
            })
        },
        /** 区县企业分布点击 → 地图选中该区县（再次点击取消） */
        handleOverviewDistrictSelect(name) {
            const key = shortDistrict(name)
            this.overviewDistrict = this.overviewDistrict === key ? '' : key
        },
        /** 重点企业 / 红码企业点击 → 打开企业画像抽屉 */
        handleKeyEnterpriseView(item) {
            this.handleProfileView({
                ...item,
                typeKey: '',
                typeLabel: '重点企业',
                typeColor: ''
            })
        },
        /** 企业预警排名行点击 → 打开企业画像抽屉（原型：行可点开企业档案） */
        handleWarningRankView(item) {
            if (!item || !item.enterpriseId) return
            const red = Number(item.red) || 0
            this.handleProfileView({
                enterpriseId: item.enterpriseId,
                id: item.enterpriseId,
                name: item.name,
                district: item.district,
                code: red > 0 ? '红码' : '黄码',
                tone: red > 0 ? 'red' : 'yellow'
            })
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
            const version = this.viewDataVersion
            const detail = await loadEnterpriseProfile(row, version).catch(() => null)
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
            const version = this.viewDataVersion
            const extra = await loadRiskDetailExtra(row, version).catch(() => null)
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
        // 地图区县点击：统计分析联动左侧区县排名与右栏构成，风险预警联动预警列表，
        // 统揽 / 赋码页联动浮动面板的「当前范围」
        handleDistrictPick(name) {
            if (this.districtRenderMode === 'analysis') {
                this.handleAnalysisDistrict(this.analysisDistrict === name ? '' : name)
                return
            }
            if (this.districtRenderMode === 'risk') {
                this.activeRiskDistrict = this.activeRiskDistrict === name ? '' : name
                return
            }
            if (this.districtRenderMode === 'overview') {
                this.overviewDistrict = this.overviewDistrict === name ? '' : name
                return
            }
            if (this.districtRenderMode === 'coding') {
                this.codingDistrict = this.codingDistrict === name ? '' : name
            }
        },
        /**
         * 区县面悬浮提示（对应原型 data-tiph / data-tipb）。
         * 优先跟随光标（事件自带 lnglat），取不到时退回区县中心点。
         */
        showDistrictTip(name, event, fallbackPosition) {
            const key = shortDistrict(name)
            const current = this.mapDistrictValues[key]
            let rows

            if (this.isWarningMapMode) {
                // 提示值一律来自接口，缺数据显「—」，不再回落到演示数据
                const tip = { warnings: '-', enterprises: '-', industry: '-' }
                const hasApi = !!this.districtEnterpriseMap
                const industryMap = this.districtIndustryMap
                if (current !== undefined) tip.warnings = current
                if (hasApi) {
                    const enterprises = this.districtEnterpriseMap[key]
                    tip.enterprises = enterprises === undefined ? '-' : enterprises
                }
                // 产业企业：接口模式下取 industryEnterpriseCount（后端 A39），无值时该行不展示
                const industryValue = industryMap ? industryMap[key] : undefined
                const industryRow = !hasApi
                    ? `<div class="map-mini-tip__row"><span>产业企业</span><b>${tip.industry}</b></div>`
                    : (industryValue != null
                        ? `<div class="map-mini-tip__row"><span>产业企业</span><b>${industryValue}</b></div>`
                        : '')
                rows = [
                    `<div class="map-mini-tip__row"><span>企业数</span><b>${tip.enterprises}</b></div>`,
                    industryRow,
                    `<div class="map-mini-tip__row"><span>预警数</span><b>${tip.warnings}</b></div>`
                ].join('')
            } else {
                // 统揽 / 赋码页：沿用原型三个字段（产业企业后端无指标，显「—」）
                const item = (this.districtTipMapOf || {})[key]
                const enterprises = item ? item.enterprises : current
                rows = [
                    `<div class="map-mini-tip__row"><span>企业数</span><b>${enterprises === undefined ? '-' : enterprises}</b></div>`,
                    `<div class="map-mini-tip__row"><span>产业企业</span><b>—</b></div>`,
                    `<div class="map-mini-tip__row"><span>预警数</span><b>${item ? item.warnings : '-'}</b></div>`
                ].join('')
            }

            const html = `<div class="map-mini-tip__title">${fullDistrict(name)}</div>${rows}`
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
            mapService.clearGroup(ENTERPRISE_POINT_GROUP)
            // 覆盖物被清空时提示框不会收到 mouseout，需主动收起
            mapService.hidePoiFloat()
        },
        /**
         * 撒企业点位（对应原型 mapSVG 的 dots）
         * 悬浮出企业卡片、点击打开企业画像抽屉（原型 data-act="ent" → openDrawer）。
         */
        renderEnterprisePoints() {
            if (!mapService.isReady()) return
            mapService.clearGroup(ENTERPRISE_POINT_GROUP)
            const T = mapService.getT()
            if (!T || !T.Marker || !T.DivIcon) return

            this.mapPoints.forEach(point => {
                const size = point.dotSize
                const box = size + 4
                const marker = new T.Marker(new T.LngLat(point.lng, point.lat), {
                    icon: new T.DivIcon({
                        html: `<span class="ent-dot" style="width:${size}px;height:${size}px;background:${point.dotColor}"></span>`,
                        className: 'ent-dot-icon',
                        iconSize: new T.Point(box, box),
                        iconAnchor: new T.Point(box / 2, box / 2)
                    })
                })
                marker.addEventListener('mouseover', () => this.showEnterpriseTip(point))
                marker.addEventListener('mouseout', () => mapService.hidePoiFloat())
                marker.addEventListener('click', () => this.handleEnterprisePoint(point))
                mapService.addOverlay(marker, ENTERPRISE_POINT_GROUP)
            })
        },
        /**
         * 企业点位悬浮卡片（对应原型 dots 的 data-tiph / data-tipb）
         * 统揽页：类型 / 区县 / 赋码 / 人员；赋码页：赋码 / 停留 / 区县
         */
        showEnterpriseTip(point) {
            const rows = this.districtRenderMode === 'coding'
                ? [
                    ['赋码', point.code],
                    ['停留', point.dwell ? `${point.dwell} 天` : '-'],
                    ['区县', point.district]
                ]
                : [
                    ['类型', point.typeLabel],
                    ['区县', point.district],
                    ['赋码', point.code],
                    ['人员', point.staff ? `${point.staff}人` : '-']
                ]
            const html = `<div class="map-mini-tip__title">${point.name}</div>` +
                rows.map(([label, value]) =>
                    `<div class="map-mini-tip__row"><span>${label}</span><b>${value || '-'}</b></div>`
                ).join('')
            mapService.showPoiFloat(
                {
                    lng: point.lng,
                    lat: point.lat,
                    tooltip: html,
                    tooltipClass: 'map-poi-tooltip--mini map-poi-tooltip--ent'
                },
                { iconSize: point.dotSize, iconShape: 'dot' }
            )
        },
        /** 点击企业点位 → 打开企业画像抽屉（对应原型 openDrawer(id)） */
        handleEnterprisePoint(point) {
            mapService.hidePoiFloat()
            if (!point.enterpriseId) {
                if (this.$message) this.$message.warning('该点位缺少企业 ID，无法打开画像')
                return
            }
            this.handleProfileView({
                enterpriseId: point.enterpriseId,
                name: point.name,
                district: point.district,
                category: point.typeLabel,
                code: point.code,
                tone: point.tone,
                people: point.staff
            })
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
            // 预警模式用预警数，统揽 / 赋码用企业数
            const valueMap = this.mapDistrictValues
            const values = Object.values(valueMap)
            const fillMin = values.length ? Math.min(...values) : 0
            const fillMax = values.length ? Math.max(...values) : 1
            const pickedDistrict = shortDistrict(this.mapPickedDistrict)
            ningboGeo.features.forEach(feature => {
                const properties = feature.properties || {}
                const name = String(properties.name || '').replace(/[市区县]$/, '')
                const value = valueMap[name]
                if (!value) return

                const selected = !!pickedDistrict && name === pickedDistrict
                const position = properties.centroid || properties.center
                const labelWidth = selected ? 84 : 72
                if (position && T.Label) labelConfigs.push({ name, value, selected, position, labelWidth })

                // 填色沿用原骨架的色阶函数（红阶 247,220,220 → 255,47,47），只把取值换成接口数据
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

            // 企业点位压在区县面之上（与原型顺序一致：面 → 标注 → 点位）
            this.renderEnterprisePoints()

            mapService.fitBounds(NINGBO_BOUNDS, { padding: [90, 520, 70, 520] })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
