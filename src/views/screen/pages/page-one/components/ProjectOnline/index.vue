<template>
    <div class="project-online">
        <div class="project-online-side">
            <ScreenPanel v-for="panel in leftPanels" :key="panel.key" :title="panel.title" fill>
                <component :is="panel.component" v-if="panel.component" />
            </ScreenPanel>
        </div>
        <div class="project-online-center" />
        <div class="project-online-side">
            <ScreenPanel v-for="panel in rightPanels" :key="panel.key" :title="panel.title" fill>
                <component :is="panel.component" v-if="panel.component" />
            </ScreenPanel>
        </div>
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import { leftPanels, rightPanels } from './panels'

export default {
    name: 'ProjectOnline',
    components: { ScreenPanel },
    computed: {
        leftPanels: () => leftPanels,
        rightPanels: () => rightPanels
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
