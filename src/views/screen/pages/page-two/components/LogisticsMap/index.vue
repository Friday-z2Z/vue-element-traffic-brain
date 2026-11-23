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

        <TransportSwitchBar />
    </div>
</template>

<script>
import { ScreenDualColumn } from '@/views/screen/components'
import TransportSwitchBar from '../TransportSwitchBar'
import { leftPanels, rightPanels } from './panels'

export default {
    name: 'LogisticsMap',
    components: { ScreenDualColumn, TransportSwitchBar },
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
