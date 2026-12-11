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
                    <component :is="panel.component" @drill="openDrill" />
                </ScreenPanel>
            </template>

            <template #right>
                <PlatformUsers />
                <BillAnalysis @drill="openDrill" />
                <PortTransport @drill="openDrill('portCapacity')" />
                <WarningList class="port-smooth__warning" @drill="openDrill('portWarning')" />
            </template>
        </ScreenDualColumn>

        <TrackQuery />
        <MapLegend />
        <FreightDrill :visible.sync="drillVisible" :topic="drillTopic" :initial-tab="drillTab" />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn } from '@/views/screen/components'
import TrackQuery from '../TrackQuery'
import MapLegend from './components/MapLegend'
import BillAnalysis from './components/BillAnalysis'
import PlatformUsers from './components/PlatformUsers'
import PortTransport from './components/PortTransport'
import WarningList from './components/WarningList'
import FreightDrill from '../FreightDrill'
import { leftPanels } from './panels'

export default {
    name: 'PortSmooth',
    components: { ScreenPanel, ScreenDualColumn, TrackQuery, MapLegend, BillAnalysis, PlatformUsers, PortTransport, WarningList, FreightDrill },
    data() { return { drillVisible: false, drillTopic: '', drillTab: '' } },
    computed: {
        leftPanels: () => leftPanels
    },
    methods: {
        openDrill(topic, tab) { this.drillTopic = topic; this.drillTab = tab || ''; this.drillVisible = true }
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
