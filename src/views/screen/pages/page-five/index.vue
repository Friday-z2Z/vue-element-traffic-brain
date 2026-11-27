<template>
    <div class="page-five view-content">
        <ScreenDualColumn>
            <template #left>
                <ScreenPanel title="公路安全应急" mode="sub" fill>
                    <template #title>
                        公路安全应急<span class="page-five__panel-tag">甬路安</span>
                    </template>
                    <template #extra>
                        <button type="button" class="page-five__panel-enter">进入&gt;</button>
                    </template>
                    <RoadEmergency />
                </ScreenPanel>
            </template>
            <template #right>
                <ScreenPanel title="港口危货安全" mode="sub" fill>
                    <template #title>
                        港口危货安全<span class="page-five__panel-tag">港口危货安全监管应用</span>
                    </template>
                    <template #extra>
                        <button type="button" class="page-five__panel-enter">进入&gt;</button>
                    </template>
                    <PortDangerousSafety />
                </ScreenPanel>
            </template>
        </ScreenDualColumn>
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn } from '@/views/screen/components'
import RoadEmergency from './components/RoadEmergency'
import PortDangerousSafety from './components/PortDangerousSafety'

export default {
    name: 'PageFive',
    components: { ScreenPanel, ScreenDualColumn, RoadEmergency, PortDangerousSafety }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
