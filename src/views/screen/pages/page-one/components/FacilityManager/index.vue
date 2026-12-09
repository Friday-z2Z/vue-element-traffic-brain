<template>
    <ScreenDualColumn>
        <template #left>
            <ScreenPanel title="设施设备总览" mode="sub" fill>
                <template #extra><OverviewExtra v-model="facilityCategory" @region-change="regionCode = $event" /></template>
                <FacilityOverview :category="facilityCategory" :region-code="regionCode" />
            </ScreenPanel>
        </template>
        <template #right>
            <ScreenPanel title="巡检养护" mode="sub" fill>
                <InspectionContent :region-code="regionCode" />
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
            facilityCategory: 'road',
            // 区县编码：getSharedRegions 选中项，透传给总览各业务接口
            regionCode: ''
        }
    }
}
</script>
