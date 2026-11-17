<template>
    <div
        class="facility-manager"
        :class="{ 'is-left-collapsed': leftCollapsed, 'is-right-collapsed': rightCollapsed }"
    >
        <div class="facility-manager__side facility-manager__side--left">
            <ScreenPanel title="设施设备总览" mode="sub" fill>
                <template #extra><OverviewExtra v-model="facilityCategory" /></template>
                <FacilityOverview :category="facilityCategory" />
            </ScreenPanel>
        </div>
        <div class="facility-manager__side facility-manager__side--right">
            <ScreenPanel title="巡检养护" mode="sub" fill>
                <InspectionContent />
            </ScreenPanel>
        </div>

        <!-- 左右面板折叠把手：左侧固定 184、右侧固定 185 -->
        <button
            type="button"
            class="facility-manager__handle facility-manager__handle--left"
            :class="{ 'is-collapsed': leftCollapsed }"
            :style="{ backgroundImage: `url('${handleLeft}')` }"
            :aria-label="leftCollapsed ? '展开左侧面板' : '收起左侧面板'"
            @click="leftCollapsed = !leftCollapsed"
        />
        <button
            type="button"
            class="facility-manager__handle facility-manager__handle--right"
            :class="{ 'is-collapsed': rightCollapsed }"
            :style="{ backgroundImage: `url('${handleRight}')` }"
            :aria-label="rightCollapsed ? '展开右侧面板' : '收起右侧面板'"
            @click="rightCollapsed = !rightCollapsed"
        />
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import FacilityOverview from './components/FacilityOverview'
import OverviewExtra from './components/FacilityOverview/OverviewExtra'
import InspectionContent from './components/InspectionContent'
import handleLeft from '@/assets/common/handle-panel-left.png'
import handleRight from '@/assets/common/handle-panel-right.png'

export default {
    name: 'FacilityManager',
    components: { ScreenPanel, FacilityOverview, OverviewExtra, InspectionContent },
    data() {
        return {
            leftCollapsed: false,
            rightCollapsed: false,
            facilityCategory: 'road',
            handleLeft,
            handleRight
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
