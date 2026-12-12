<template>
    <div class="passenger-online-page">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <TopicDetail
                    v-if="activeTopic"
                    side="left"
                    :topic-key="activeTopic"
                    @back="resetTopic"
                    @enterprises="$refs.bikeEnterprises.open($event)"
                />
                <ScreenPanel v-if="!activeTopic" fill>
                    <div class="passenger-online">
                        <div class="passenger-online__tabs">
                            <ScreenSegmenter
                                v-model="activeKey"
                                :options="segmenterOptions"
                                variant="screen"
                                block
                            >
                                <template #icon="{ item, active }">
                                    <span :class="['passenger-online__tab', { 'is-active': active }]">
                                        <span class="passenger-online__tab-label">{{ item.displayLabel }}</span>
                                        <span class="passenger-online__tab-value">
                                            {{ item.displayValue }}<em>{{ item.unit }}</em>
                                        </span>
                                    </span>
                                </template>
                            </ScreenSegmenter>
                        </div>

                        <CapacityOverview :points="currentTrend" @year-change="onCapacityYear" @drill="openCapacity" />
                        <FormatAnalysis :data="currentData" :label="currentTab.label" :is-vehicle="activeKey === 'vehicle'" :active-counts="activityCounts" :activity-error="activityError" @select="openSubject" @active="openActivity" />
                        <DistrictAnalysis class="passenger-online__district" :data="currentData" @pick="openCapacity" />
                    </div>
                </ScreenPanel>
            </template>

            <template #right>
                <TopicDetail
                    v-if="activeTopic"
                    side="right"
                    :topic-key="activeTopic"
                />
                <ScreenPanel v-if="!activeTopic" title="预警总览" fill>
                    <template #extra>
                        <ScreenFilterBar>
                            <ScreenDatePicker v-model="warningMonth" type="month" :clearable="false" :editable="false" />
                        </ScreenFilterBar>
                    </template>
                    <WarningOverview
                        :warning-total="warningView.total"
                        :warning-stats="warningView.stats"
                        :warning-types="warningView.types"
                        @open="openWarning"
                    />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="企业预警数量分析" fill>
                    <template #extra>
                        <span class="passenger-online-page__panel-note">{{ enterpriseWarningNote }}</span>
                    </template>
                    <EnterpriseWarningRanking :warnings="warningView.rankings" @open="openWarning" />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="注册地分析" auto-height>
                    <template #extra>
                        <span class="passenger-online-page__panel-note">{{ registrationNote }}</span>
                    </template>
                    <RegistrationAnalysis :rows="warningView.registration" @district="openDistrict" />
                </ScreenPanel>
            </template>
        </ScreenDualColumn>

        <MapDock
            class="passenger-online-page__dock"
            :active-key="activeTopic"
            @select="handleTopicSelect"
        />
        <WarningEventDialog :visible.sync="warningVisible" :query="warningQuery" :records="warningView.events" show-detail />
        <SubjectListDialog :visible.sync="subjectVisible" :dimension="activeKey" :mode-name="subjectMode" :year="capacityYear" />
        <PassengerActivityDialog :visible.sync="activityVisible" :mode="activityMode" :modes="bundles.vehicle.format" />
        <BikeEnterpriseDialog ref="bikeEnterprises" />
        <CapacityDrillDialog :visible.sync="capacityVisible" :query="capacityQuery" />

        <!-- 客运车辆地图图例（与底部 tab 联动：默认平铺仅勾选公交车，选中 tab 后转树结构） -->
        <VehicleLegend :active-key="activeTopic" @legend-visibility="onLegendVisibility" />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn, ScreenSegmenter, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import CapacityOverview from './components/CapacityOverview'
import FormatAnalysis from './components/FormatAnalysis'
import DistrictAnalysis from './components/DistrictAnalysis'
import WarningOverview from './components/WarningOverview'
import EnterpriseWarningRanking from './components/EnterpriseWarningRanking'
import RegistrationAnalysis from './components/RegistrationAnalysis'
import { registrationNote } from './components/RegistrationAnalysis/data'
import MapDock from '../MapDock'
import TopicDetail from '../TopicDetail'
import VehicleLegend from './components/VehicleLegend'
import WarningEventDialog from '../../dialogs/WarningEventDialog'
import SubjectListDialog from '../../dialogs/SubjectListDialog'
import PassengerActivityDialog from '../../dialogs/PassengerActivityDialog'
import { getPassengerActivity } from '@/api/screen/travel'
import BikeEnterpriseDialog from '../../dialogs/BikeEnterpriseDialog'
import CapacityDrillDialog from '../../dialogs/CapacityDrillDialog'
import { getCurrentYear } from '@/views/screen/utils/date'
import { emptyCapacityBundle, loadCapacitySubject, loadWarnings } from '../../travel/query'

export default {
    name: 'PassengerOnline',
    components: {
        ScreenPanel,
        ScreenDualColumn,
        ScreenSegmenter,
        ScreenFilterBar,
        ScreenDatePicker,
        CapacityOverview,
        FormatAnalysis,
        DistrictAnalysis,
        WarningOverview,
        EnterpriseWarningRanking,
        RegistrationAnalysis,
        MapDock,
        TopicDetail,
        VehicleLegend,
        WarningEventDialog,
        SubjectListDialog,
        PassengerActivityDialog,
        BikeEnterpriseDialog,
        CapacityDrillDialog
    },
    data() {
        const bundle = emptyCapacityBundle()
        const now = new Date()
        const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
        const warningMonth = `${previousMonth.getFullYear()}-${String(previousMonth.getMonth() + 1).padStart(2, '0')}`
        return {
            tabs: [
                { key: 'staff', label: '从业人员', value: '-', unit: '人', icon: 'el-icon-user' },
                { key: 'vehicle', label: '备案车辆', value: '-', unit: '辆', icon: 'el-icon-truck' },
                { key: 'company', label: '营运公司', value: '-', unit: '个', icon: 'el-icon-office-building' },
                { key: 'line', label: '线路数', value: '-', unit: '条', icon: 'el-icon-guide' }
            ],
            bundles: bundle,
            capacityYear: getCurrentYear(),
            activeKey: 'staff',
            warningMonth,
            warningView: {
                total: '-',
                stats: [
                    { key: 'total', label: '预警总数', value: '-', unit: '起', tone: 'blue', active: true },
                    { key: 'overdue', label: '已逾期', value: '-', unit: '起', tone: 'red' },
                    { key: 'handled', label: '已处理', value: '-', unit: '起', tone: 'blue' }
                ],
                types: [],
                rankings: [],
                registration: [],
                events: []
            },
            enterpriseWarningNote: warningMonth,
            registrationNote,
            warningVisible: false,
            warningQuery: {},
            subjectVisible: false,
            subjectMode: '',
            activityVisible: false,
            activityMode: '',
            activityCounts: {},
            activityError: false,
            capacityVisible: false,
            capacityQuery: {},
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
            return this.bundles[this.activeKey] || emptyCapacityBundle().staff
        },
        currentTrend() {
            return (this.currentData && this.currentData.trend) || []
        },
        currentTab() {
            return this.tabs.find(tab => tab.key === this.activeKey) || this.tabs[0]
        }
    },
    watch: {
        warningMonth() {
            this.loadWarning()
        },
        capacityYear() {
            this.loadCapacity()
        }
    },
    created() {
        this.loadCapacity()
        this.loadWarning()
        this.loadActivity()
    },
    methods: {
        async loadActivity() {
            try {
                const res = await getPassengerActivity({})
                this.activityCounts = (res.data && res.data.today) || {}
                this.activityError = false
            } catch (error) {
                this.activityCounts = {}
                this.activityError = true
            }
        },
        openActivity(item) {
            this.activityMode = item.key
            this.activityVisible = true
        },
        onCapacityYear(value) {
            this.capacityYear = value
        },
        async loadCapacity() {
            const keys = ['staff', 'vehicle', 'company', 'line']
            const year = this.capacityYear
            const results = await Promise.all(keys.map(key => loadCapacitySubject(key, year).catch(() => null)))
            if (this.capacityYear !== year) return
            results.forEach((item, index) => {
                const key = keys[index]
                if (!item) return
                this.$set(this.bundles, key, item)
                const tab = this.tabs.find(row => row.key === key)
                if (tab) tab.value = item.total
            })
        },
        async loadWarning() {
            const month = this.warningMonth
            const data = await loadWarnings(month).catch(() => null)
            if (this.warningMonth !== month || !data) return
            const companyCount = data.rankings.length
            const warningSum = data.rankings.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
            const periodLabel = month
            this.enterpriseWarningNote = companyCount
                ? `共${companyCount}家企业 · 合计${warningSum.toLocaleString('zh-CN')}起 · ${periodLabel}`
                : periodLabel
            this.warningView = {
                total: data.total,
                stats: [
                    { key: 'total', label: '预警总数', value: data.total, unit: '起', tone: 'blue', active: true },
                    { key: 'overdue', label: '已逾期', value: data.overdue, unit: '起', tone: 'red' },
                    { key: 'handled', label: '已处理', value: data.disposed, unit: '起', tone: 'blue' }
                ],
                types: data.types,
                rankings: data.rankings,
                registration: data.registration,
                events: data.events
            }
        },
        openWarning(query) {
            this.warningQuery = query || {}
            this.warningVisible = true
        },
        openDistrict(payload) {
            const name = payload && payload.name ? payload.name : payload
            const code = payload && payload.code
            this.openWarning({ title: name, district: name, regionCode: code, scope: '车辆注册地' })
        },
        openSubject(name) {
            this.subjectMode = name
            this.subjectVisible = true
        },
        openCapacity(payload) {
            this.capacityQuery = Object.assign({ dimension: this.activeKey, year: this.capacityYear }, payload || {})
            this.capacityVisible = true
        },
        handleTopicSelect(key) {
            this.activeTopic = key
        },
        onLegendVisibility(visibility) {
            this.$emit('legend-visibility', visibility)
        },
        resetTopic() {
            this.activeTopic = ''
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
