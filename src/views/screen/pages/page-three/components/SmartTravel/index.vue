<template>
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
</template>

<script>
import { ScreenPanel, ScreenDualColumn } from '@/views/screen/components'
import { leftPanels, rightPanels } from './panels'

export default {
    name: 'SmartTravel',
    components: { ScreenPanel, ScreenDualColumn },
    computed: {
        leftPanels: () => leftPanels,
        rightPanels: () => rightPanels
    }
}
</script>
