<template>
    <div class="freight-online-page">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <ScreenPanel fill>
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

                        <CapacityOverview />
                        <FormatAnalysis :data="currentData" />
                        <DistrictAnalysis class="freight-online__district" :data="currentData" />
                    </div>
                </ScreenPanel>
            </template>

            <template #right>
                <SafetyWarning class="freight-online__safety" />
                <CreditRanking class="freight-online__credit" />
                <SupplyDemand class="freight-online__supply" />
            </template>
        </ScreenDualColumn>

        <TrackQuery />
        <VehicleLegend />
        <TransportSwitchBar />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn, ScreenSegmenter } from '@/views/screen/components'
import TrackQuery from '../TrackQuery'
import TransportSwitchBar from '../TransportSwitchBar'
import VehicleLegend from './components/VehicleLegend'
import CapacityOverview from './components/CapacityOverview'
import FormatAnalysis from './components/FormatAnalysis'
import DistrictAnalysis from './components/DistrictAnalysis'
import SafetyWarning from './components/SafetyWarning'
import CreditRanking from './components/CreditRanking'
import SupplyDemand from './components/SupplyDemand'
import { topTabs, tabData } from './data'

export default {
    name: 'FreightOnline',
    components: {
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
        TransportSwitchBar
    },
    data() {
        return {
            tabs: topTabs,
            activeKey: 'company'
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
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
