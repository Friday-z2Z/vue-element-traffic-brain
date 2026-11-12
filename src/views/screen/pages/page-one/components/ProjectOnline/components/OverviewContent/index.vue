<template>
    <div class="overview-content">
        <OverviewSegmenter />
        <div class="overview-content__board">
            <ProgressGroup v-for="group in groups" :key="group.key" :group="group" />
        </div>
    </div>
</template>

<script>
import OverviewSegmenter from '../OverviewSegmenter'
import ProgressGroup from './ProgressGroup'
import { progressGroups } from './progress'

export default {
    name: 'OverviewContent',
    components: { OverviewSegmenter, ProgressGroup },
    computed: {
        groups: () => progressGroups
    }
}
</script>

<style lang="scss" scoped>
.overview-content {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    gap: 10px;

    &__board {
        flex: 1 1 auto;
        display: flex;
        gap: 10px;
    }
}
</style>
