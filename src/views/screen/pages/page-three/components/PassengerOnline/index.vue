<template>
    <div class="passenger-online-page">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <ScreenPanel fill>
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
                <ScreenPanel title="预警总览" fill>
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

                <ScreenPanel title="企业预警数量分析" fill>
                    <template #extra>
                        <span class="passenger-online-page__panel-note">{{ enterpriseWarningNote }}</span>
                    </template>
                    <EnterpriseWarningRanking />
                </ScreenPanel>

                <ScreenPanel title="注册地分析" auto-height>
                    <template #extra>
                        <span class="passenger-online-page__panel-note">{{ registrationNote }}</span>
                    </template>
                    <RegistrationAnalysis />
                </ScreenPanel>
            </template>
        </ScreenDualColumn>

        <MapDock class="passenger-online-page__dock" />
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
        MapDock
    },
    data() {
        return {
            tabs: topTabs,
            activeKey: 'staff',
            period: 'week',
            enterpriseWarningNote,
            registrationNote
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
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
