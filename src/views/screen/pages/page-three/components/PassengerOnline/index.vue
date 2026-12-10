<template>
    <div class="passenger-online-page">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <TopicDetail
                    v-if="activeTopic"
                    side="left"
                    :topic-key="activeTopic"
                    @back="resetTopic"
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

                        <CapacityOverview />
                        <FormatAnalysis :data="currentData" :label="currentTab.label" />
                        <DistrictAnalysis class="passenger-online__district" :data="currentData" />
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
                            <el-select
                                v-model="period"
                                size="mini"
                                popper-class="screen-select-dropdown"
                                class="passenger-online-page__period"
                            >
                                <el-option label="近七天" value="week" />
                                <el-option label="近三十天" value="month" />
                            </el-select>
                        </ScreenFilterBar>
                    </template>
                    <WarningOverview />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="企业预警数量分析" fill>
                    <template #extra>
                        <span class="passenger-online-page__panel-note">{{ enterpriseWarningNote }}</span>
                    </template>
                    <EnterpriseWarningRanking />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="注册地分析" auto-height>
                    <template #extra>
                        <span class="passenger-online-page__panel-note">{{ registrationNote }}</span>
                    </template>
                    <RegistrationAnalysis />
                </ScreenPanel>
            </template>
        </ScreenDualColumn>

        <MapDock
            class="passenger-online-page__dock"
            :active-key="activeTopic"
            @select="handleTopicSelect"
        />

        <!-- 客运车辆地图图例（与底部 tab 联动：默认平铺仅勾选公交车，选中 tab 后转树结构） -->
        <VehicleLegend :active-key="activeTopic" />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn, ScreenSegmenter, ScreenFilterBar } from '@/views/screen/components'
import CapacityOverview from './components/CapacityOverview'
import FormatAnalysis from './components/FormatAnalysis'
import DistrictAnalysis from './components/DistrictAnalysis'
import WarningOverview from './components/WarningOverview'
import EnterpriseWarningRanking from './components/EnterpriseWarningRanking'
import { enterpriseWarningNote } from './components/EnterpriseWarningRanking/ranking'
import RegistrationAnalysis from './components/RegistrationAnalysis'
import { registrationNote } from './components/RegistrationAnalysis/data'
import MapDock from '../MapDock'
import TopicDetail from '../TopicDetail'
import VehicleLegend from './components/VehicleLegend'
import { topTabs, tabData } from './data'

export default {
    name: 'PassengerOnline',
    components: {
        ScreenPanel,
        ScreenDualColumn,
        ScreenSegmenter,
        ScreenFilterBar,
        CapacityOverview,
        FormatAnalysis,
        DistrictAnalysis,
        WarningOverview,
        EnterpriseWarningRanking,
        RegistrationAnalysis,
        MapDock,
        TopicDetail,
        VehicleLegend
    },
    data() {
        return {
            tabs: topTabs,
            activeKey: 'staff',
            period: 'week',
            enterpriseWarningNote,
            registrationNote,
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
            return tabData[this.activeKey]
        },
        currentTab() {
            return this.tabs.find(tab => tab.key === this.activeKey) || this.tabs[0]
        }
    },
    methods: {
        handleTopicSelect(key) {
            this.activeTopic = key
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
