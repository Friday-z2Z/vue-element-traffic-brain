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
        </ScreenDualColumn>

        <MapDock class="passenger-online-page__dock" />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn, ScreenSegmenter } from '@/views/screen/components'
import CapacityOverview from './components/CapacityOverview'
import FormatAnalysis from './components/FormatAnalysis'
import DistrictAnalysis from './components/DistrictAnalysis'
import MapDock from '../MapDock'
import { topTabs, tabData } from './data'

export default {
    name: 'PassengerOnline',
    components: { ScreenPanel, ScreenDualColumn, ScreenSegmenter, CapacityOverview, FormatAnalysis, DistrictAnalysis, MapDock },
    data() {
        return {
            tabs: topTabs,
            activeKey: 'staff'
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
