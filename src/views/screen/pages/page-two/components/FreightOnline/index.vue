<template>
    <div class="freight-online-page">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <!-- 专题模式：底部货运方式切换栏选中后，左右两侧替换为专题内容 -->
                <TopicDetail
                    v-if="activeTopic"
                    side="left"
                    :topic-key="activeTopic"
                    @back="resetTopic"
                    @drill="openGeneralDrill"
                />
                <ScreenPanel v-else fill>
                    <div class="freight-online">
                        <div class="freight-online__tabs">
                            <ScreenSegmenter
                                v-model="activeKey"
                                :options="segmenterOptions"
                                variant="screen"
                                block
                            >
                                <template #icon="{ item, active }">
                                    <span :class="['freight-online__tab', { 'is-active': active }]">
                                        <span class="freight-online__tab-label">{{ item.displayLabel }}</span>
                                        <span class="freight-online__tab-value">
                                            {{ item.displayValue }}<em>{{ item.unit }}</em>
                                        </span>
                                    </span>
                                </template>
                            </ScreenSegmenter>
                        </div>

                        <CapacityOverview @drill="openDrill(activeKey)" />

                        <!-- 遮罩只盖页签之下的分析内容（CapacityOverview 自带独立 loading），页签保持可见 -->
                        <div class="freight-online__content">
                            <!-- 提前占位：tabData 初始为空骨架，两个分析模块始终渲染（内部空状态自显） -->
                            <FormatAnalysis :loading="loading" :data="currentData" @click.native="openDrill(activeKey)" />
                            <DistrictAnalysis :loading="loading" class="freight-online__district" :data="currentData" @click.native="openDistrictDrill" />
                        </div>
                    </div>
                </ScreenPanel>
            </template>

            <template #right>
                <TopicDetail
                    v-if="activeTopic"
                    side="right"
                    :topic-key="activeTopic"
                    @drill="openGeneralDrill"
                />
                <template v-else>
                    <SafetyWarning class="freight-online__safety" @drill="warningVisible = true" />
                    <CreditRanking class="freight-online__credit" @drill="enterpriseWarningVisible = true" />
                    <SupplyDemand class="freight-online__supply" @drill="districtWarningVisible = true" />
                </template>
            </template>
        </ScreenDualColumn>

        <WarningOverview :visible.sync="warningVisible" />
        <EnterpriseWarning :visible.sync="enterpriseWarningVisible" />
        <DistrictWarning :visible.sync="districtWarningVisible" />
        <FreightDrill :visible.sync="drillVisible" :topic="drillTopic" />
        <GeneralEnterpriseDialog :visible.sync="generalBaseVisible" />
        <GeneralVehicleDialog :visible.sync="generalVehicleVisible" />
        <GeneralStaffDialog :visible.sync="generalStaffVisible" />
        <GeneralQualificationDialog :visible.sync="generalQualificationVisible" />
        <GeneralViolationDialog :visible.sync="generalViolationVisible" />
        <GeneralDisposalDialog :visible.sync="generalDisposalVisible" />
        <TrackQuery ref="trackQuery" />
        <VehicleLegend
            :active-topic="activeTopic"
            @track-query="openTrackQuery"
            @legend-visibility="onHeavyLegendVisibility"
        />
        <TransportSwitchBar
            :active-key="activeTopic"
            @select="handleTopicSelect"
            @reclick="resetTopic"
        />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn, ScreenSegmenter } from '@/views/screen/components'
import TrackQuery from '../TrackQuery'
import FreightDrill from '../FreightDrill'
import WarningOverview from '../FreightDrill/WarningOverview'
import EnterpriseWarning from '../FreightDrill/EnterpriseWarning'
import DistrictWarning from '../FreightDrill/DistrictWarning'
import TransportSwitchBar from '../TransportSwitchBar'
import TopicDetail from '../TopicDetail'
import GeneralEnterpriseDialog from '../TopicDetail/components/GeneralEnterpriseDialog'
import GeneralVehicleDialog from '../TopicDetail/components/GeneralVehicleDialog'
import GeneralStaffDialog from '../TopicDetail/components/GeneralStaffDialog'
import GeneralQualificationDialog from '../TopicDetail/components/GeneralQualificationDialog'
import GeneralViolationDialog from '../TopicDetail/components/GeneralViolationDialog'
import GeneralDisposalDialog from '../TopicDetail/components/GeneralDisposalDialog'
import VehicleLegend from './components/VehicleLegend'
import CapacityOverview from './components/CapacityOverview'
import FormatAnalysis from './components/FormatAnalysis'
import DistrictAnalysis from './components/DistrictAnalysis'
import SafetyWarning from './components/SafetyWarning'
import CreditRanking from './components/CreditRanking'
import SupplyDemand from './components/SupplyDemand'
import { topTabs, SUBJECT_TYPES, buildTabData } from './data'
import { getCapacityOverview, getCapacityIndustries, getCapacityDistricts } from '@/api/screen/freight'
import { getBusinessYear, toNum, formatNumberOrDash, hasValue, pickData } from '../../utils'
import { loadHeavyTopic } from '../../heavyTopic'
import { clearHeavyMap, loadHeavyMap, setHeavyVisibility } from '../../heavyMap'

export default {
    name: 'FreightOnline',
    components: {
        FreightDrill,
        WarningOverview,
        EnterpriseWarning,
        DistrictWarning,
        ScreenPanel,
        ScreenDualColumn,
        ScreenSegmenter,
        TrackQuery,
        VehicleLegend,
        CapacityOverview,
        FormatAnalysis,
        DistrictAnalysis,
        SafetyWarning,
        CreditRanking,
        SupplyDemand,
        TransportSwitchBar,
        TopicDetail,
        GeneralEnterpriseDialog,
        GeneralVehicleDialog,
        GeneralStaffDialog,
        GeneralQualificationDialog,
        GeneralViolationDialog,
        GeneralDisposalDialog
    },
    data() {
        return {
            // 数据加载中：根面板遮罩盖在骨架之上，全部运力请求结束后按数据情况展示内容或空状态
            warningVisible: false,
            enterpriseWarningVisible: false,
            districtWarningVisible: false,
            drillVisible: false,
            drillTopic: '',
            generalBaseVisible: false,
            generalVehicleVisible: false,
            generalStaffVisible: false,
            generalQualificationVisible: false,
            generalViolationVisible: false,
            generalDisposalVisible: false,
            loading: true,
            tabs: topTabs,
            activeKey: 'company',
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            // 提前占位：初始即构建空骨架（format/districts/categories 为空数组 → 内部显示空状态）
            tabData: buildTabData({}),
            // 底部货运方式切换栏选中的专题 key：'' 为默认双栏面板，选中后左右两侧替换为专题内容
            activeTopic: ''
        }
    },
    computed: {
        segmenterOptions() {
            return this.tabs.map(tab => ({
                value: tab.key,
                label: '',
                icon: 'custom',
                displayLabel: tab.label,
                displayValue: tab.value,
                unit: tab.unit
            }))
        },
        currentData() {
            return this.tabData[this.activeKey]
        }
    },
    created() {
        this.fetchTabData()
    },
    beforeDestroy() {
        clearHeavyMap()
    },
    methods: {
        openTrackQuery() {
            const track = this.$refs.trackQuery
            if (track && typeof track.toggleTrigger === 'function' && !track.visible) track.toggleTrigger()
        },
        onHeavyLegendVisibility(visibility) {
            if (this.activeTopic === 'general') setHeavyVisibility(visibility)
        },
        openDrill(key) { this.drillTopic = SUBJECT_TYPES[key]; this.drillVisible = true },
        openGeneralDrill(key) {
            if (key === 'generalEnterpriseBase') this.generalBaseVisible = true
            if (key === 'generalVehicleStructure') this.generalVehicleVisible = true
            if (key === 'generalStaff') this.generalStaffVisible = true
            if (key === 'generalQualificationWarning') this.generalQualificationVisible = true
            if (key === 'generalViolationWarning') this.generalViolationVisible = true
            if (key === 'generalDisposal') this.generalDisposalVisible = true
        },
        openDistrictDrill() { this.drillTopic = this.activeKey === 'company' ? 'enterpriseDistrict' : SUBJECT_TYPES[this.activeKey]; this.drillVisible = true },
        // 底部货运方式切换栏点击：进入对应专题
        handleTopicSelect(key) {
            this.activeTopic = key
            if (key === 'general') {
                loadHeavyTopic(true)
                loadHeavyMap({ onTrack: this.openTrackQuery })
            } else {
                clearHeavyMap()
            }
        },
        // 返回按钮 / 重复点击当前专题：退出专题恢复默认面板
        resetTopic() {
            this.activeTopic = ''
            clearHeavyMap()
        },
        // 三个运力接口 × 4 个统计主体，全部返回后统一组装 tabData
        fetchTabData() {
            const { year } = this
            const fetchBySubject = (fetcher, name) => Promise.all(
                topTabs.map(tab => fetcher({ year, subjectType: SUBJECT_TYPES[tab.key] })
                    .then(res => pickData(res))
                    .catch(err => {
                        console.warn(`[物畅其流] ${name}接口请求失败`, err)
                        return null
                    }))
            )

            Promise.all([
                fetchBySubject(getCapacityOverview, '运力规模总览'),
                fetchBySubject(getCapacityIndustries, '货运业态分析'),
                fetchBySubject(getCapacityDistricts, '货运区县分布')
            ]).then(([overviews, industries, districts]) => {
                this.tabs = topTabs.map((tab, index) => ({
                    ...tab,
                    // 统计主体无数据（失败 / NO_DATA）展示 '-'
                    value: formatNumberOrDash(overviews[index] && overviews[index].total)
                }))
                const payload = topTabs.reduce((result, tab, index) => {
                    const overview = overviews[index] || {}
                    result[tab.key] = {
                        total: hasValue(overview.total) ? toNum(overview.total) : null,
                        industriesItems: (industries[index] && industries[index].items) || [],
                        districtsItems: (districts[index] && districts[index].items) || []
                    }
                    return result
                }, {})
                this.tabData = buildTabData(payload)
            }).finally(() => {
                this.loading = false
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
