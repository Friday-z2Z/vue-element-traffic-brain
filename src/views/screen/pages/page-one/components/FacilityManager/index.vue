<template>
    <ScreenDualColumn>
        <template #left>
            <ScreenPanel title="设施设备总览" mode="sub" fill>
                <template #extra><OverviewExtra v-model="facilityCategory" /></template>
                <FacilityOverview :category="facilityCategory" />
            </ScreenPanel>
        </template>
        <template #right>
            <ScreenPanel title="巡检养护" mode="sub" fill>
                <InspectionContent />
            </ScreenPanel>
        </template>
    </ScreenDualColumn>
</template>

<script>
import { ScreenPanel, ScreenDualColumn } from '@/views/screen/components'
import FacilityOverview from './components/FacilityOverview'
import OverviewExtra from './components/FacilityOverview/OverviewExtra'
import InspectionContent from './components/InspectionContent'

export default {
    name: 'FacilityManager',
    components: { ScreenPanel, ScreenDualColumn, FacilityOverview, OverviewExtra, InspectionContent },
    data() {
        return {
            facilityCategory: 'road'
        }
    }
}
</script>
