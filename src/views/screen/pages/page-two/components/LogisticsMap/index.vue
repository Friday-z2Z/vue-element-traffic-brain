<template>
    <div class="logistics-map">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <component
                    :is="panel.component"
                    v-for="panel in leftPanels"
                    :key="panel.key"
                />
            </template>

            <template #right>
                <component
                    :is="panel.component"
                    v-for="panel in rightPanels"
                    :key="panel.key"
                />
            </template>
        </ScreenDualColumn>

        <TrackQuery />
        <MapLegend />
    </div>
</template>

<script>
import { ScreenDualColumn } from '@/views/screen/components'
import TrackQuery from '../TrackQuery'
import MapLegend from './components/MapLegend'
import { leftPanels, rightPanels } from './panels'

export default {
    name: 'LogisticsMap',
    components: { ScreenDualColumn, TrackQuery, MapLegend },
    data() {
        return {
            leftPanels,
            rightPanels
        }
    }
}
</script>

<style lang="scss" scoped>
.logistics-map {
    position: relative;
    height: 100%;
}
</style>
