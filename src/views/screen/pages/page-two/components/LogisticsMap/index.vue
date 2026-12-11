<template>
    <div class="logistics-map">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <component
                    :is="panel.component"
                    v-for="panel in leftPanels"
                    :key="panel.key"
                    @drill="openDrill"
                />
            </template>

            <template #right>
                <component
                    :is="panel.component"
                    v-for="panel in rightPanels"
                    :key="panel.key"
                    @drill="openDrill"
                />
            </template>
        </ScreenDualColumn>

        <TrackQuery />
        <MapLegend />
        <LogisticsDrill
            :visible.sync="drillVisible"
            :kind="drillKind"
            :type="drillType"
            :initial-tab="drillInitialTab"
        />
    </div>
</template>

<script>
import { ScreenDualColumn } from '@/views/screen/components'
import TrackQuery from '../TrackQuery'
import MapLegend from './components/MapLegend'
import LogisticsDrill from './components/LogisticsDrill'
import { leftPanels, rightPanels } from './panels'

export default {
    name: 'LogisticsMap',
    components: { ScreenDualColumn, TrackQuery, MapLegend, LogisticsDrill },
    data() {
        return {
            leftPanels,
            rightPanels,
            drillVisible: false,
            drillKind: 'facility',
            drillType: 'road',
            drillInitialTab: ''
        }
    },
    methods: {
        openDrill(payload) {
            this.drillKind = payload.kind
            this.drillType = payload.type || 'road'
            this.drillInitialTab = payload.initialTab || ''
            this.drillVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
.logistics-map {
    position: relative;
    height: 100%;
}

::v-deep .logistics-drill-entry {
    flex: 0 0 auto;
    margin-left: 12px;
    padding: 0;
    border: 0;
    background: transparent;
    color: $screen-blue;
    font-size: 13px;
    white-space: nowrap;
    cursor: pointer;

    &:hover { color: #1c91ea; }
}
</style>
