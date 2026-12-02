<template>
    <div class="port-smooth">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <ScreenPanel
                    v-for="panel in leftPanels"
                    :key="panel.key"
                    :title="panel.title"
                    :fill="panel.fill"
                >
                    <component :is="panel.component" />
                </ScreenPanel>
            </template>

            <template #right>
                <BillAnalysis />
                <PortTransport />
                <WarningList class="port-smooth__warning" />
            </template>
        </ScreenDualColumn>

        <TrackQuery />
        <MapLegend />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn } from '@/views/screen/components'
import TrackQuery from '../TrackQuery'
import MapLegend from './components/MapLegend'
import BillAnalysis from './components/BillAnalysis'
import PortTransport from './components/PortTransport'
import WarningList from './components/WarningList'
import { leftPanels } from './panels'

export default {
    name: 'PortSmooth',
    components: { ScreenPanel, ScreenDualColumn, TrackQuery, MapLegend, BillAnalysis, PortTransport, WarningList },
    computed: {
        leftPanels: () => leftPanels
    }
}
</script>

<style lang="scss" scoped>
.port-smooth {
    position: relative;
    height: 100%;
}

// 右侧三个面板：表格行数较多，预警清单分配更大的高度权重
.port-smooth__warning {
    flex-grow: 1.25;
}
</style>
