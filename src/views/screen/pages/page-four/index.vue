<template>
    <div class="page-four view-content">
        <div v-if="!isDisposalPage" class="page-four-menu u-flex-x-center">
            <ScreenSecondMenu v-model="activeTab" :options="menuOptions" />
        </div>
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
        <EnterpriseLegend
            v-if="enterpriseCodeActive && activeControl === 'coding'"
            :items="codingLegendItems"
        />
        <AnalysisLegend
            v-if="enterpriseCodeActive && activeControl === 'analysis'"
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
                        :title="activeControl === 'overview' ? '从业人员总数统计' : (activeControl === 'coding' ? '红码企业清单' : (activeControl === 'analysis' ? '反馈情况分析' : ''))"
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
                        <EmploymentStatsPanel v-if="activeControl === 'overview'" />
                        <RedEnterprisePanel v-else-if="activeControl === 'coding'" />
                        <FeedbackAnalysisPanel v-else-if="activeControl === 'analysis'" />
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
import { Segmenter, Pagination } from '@/components'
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
        EnterpriseWarningRankPanel
    },
    data() {
        return {
            activeTab: defaultTab,
            activeIndustry: defaultIndustry,
            industryOptions,
            activeControl: defaultControl,
            controlTabs,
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
        isDisposalPage() {
            return this.enterpriseCodeActive && this.activeControl === 'disposal'
        },
        showEnterpriseContent() {
            return this.enterpriseCodeActive && ['overview', 'coding', 'analysis'].includes(this.activeControl)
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
        }
    },
    created() {
        if (this.$EventBus) this.$EventBus.$on('screen-map-fullscreen', this.onMapFullscreen)
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off('screen-map-fullscreen', this.onMapFullscreen)
            this.$EventBus.$emit('screen-map-visibility', { visible: true })
        }
        if (this.$route) this.$route.meta.background = ''
    },
    methods: {
        onMapFullscreen(active) {
            this.isMapFullscreen = Boolean(active)
        },
        syncMapVisibility() {
            if (!this.$EventBus) return
            this.$EventBus.$emit('screen-map-visibility', { visible: !this.isDisposalPage })
        },
        syncPageBackground() {
            if (!this.$route) return
            this.$route.meta.background = this.isDisposalPage ? disposalBg : ''
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
