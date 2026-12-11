<template>
    <div class="smart-travel">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <template v-for="panel in leftPanels">
                    <ScreenPanel
                        v-if="panel.extra"
                        :key="panel.key"
                        :title="panel.title"
                        :fill="panel.fill"
                        :grow="panel.grow"
                        :auto-height="panel.autoHeight"
                        :body-padding="panel.bodyPadding"
                    >
                        <template #extra>
                            <component :is="panel.extra" />
                        </template>
                        <component :is="panel.component" />
                    </ScreenPanel>
                    <ScreenPanel
                        v-else
                        :key="panel.key"
                        :title="panel.title"
                        :fill="panel.fill"
                        :grow="panel.grow"
                        :auto-height="panel.autoHeight"
                        :body-padding="panel.bodyPadding"
                    >
                        <component :is="panel.component" />
                    </ScreenPanel>
                </template>
            </template>

            <template #right>
                <ScreenPanel
                    v-for="panel in rightPanels"
                    :key="panel.key"
                    :title="panel.title"
                    :fill="panel.fill"
                    :grow="panel.grow"
                    :auto-height="panel.autoHeight"
                    :body-padding="panel.bodyPadding"
                >
                    <component :is="panel.component" />
                </ScreenPanel>
            </template>
        </ScreenDualColumn>
        <MapLayer @change="onLayerChange" />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn } from '@/views/screen/components'
import { leftPanels, rightPanels } from './panels'
import MapLayer from './components/MapLayer'

export default {
    name: 'SmartTravel',
    components: { ScreenPanel, ScreenDualColumn, MapLayer },
    computed: {
        leftPanels: () => leftPanels,
        rightPanels: () => rightPanels
    },
    methods: {
        onLayerChange(payload) {
            this.$emit('layer-change', payload)
        }
    }
}
</script>

<style lang="scss" scoped>
.smart-travel {
    height: 100%;
}
</style>
