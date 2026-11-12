<template>
    <div class="project-online">
        <div class="project-online-side">
            <ScreenPanel v-for="panel in leftPanels" :key="panel.key" :title="panel.title" :fill="panel.fill">
                <template #extra>
                    <component :is="panel.extra" v-if="panel.extra" />
                </template>
                <template #default>
                    <component :is="panel.component" v-if="panel.component" />
                    <Empty v-else auto />
                </template>
            </ScreenPanel>
        </div>
        <div class="project-online-center">
            <Empty auto />
        </div>
        <div class="project-online-side">
            <ScreenPanel v-for="panel in rightPanels" :key="panel.key" :title="panel.title" :fill="panel.fill">
                <template #extra>
                    <component :is="panel.extra" v-if="panel.extra" />
                </template>
                <template #default>
                    <component :is="panel.component" v-if="panel.component" />
                    <Empty v-else auto />
                </template>
            </ScreenPanel>
        </div>
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import { leftPanels, rightPanels } from './panels'

export default {
    name: 'ProjectOnline',
    components: { ScreenPanel, Empty },
    computed: {
        leftPanels: () => leftPanels,
        rightPanels: () => rightPanels
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
