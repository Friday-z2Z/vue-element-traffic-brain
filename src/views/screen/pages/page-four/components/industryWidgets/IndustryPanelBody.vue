<template>
    <div class="industry-panel-body">
        <ObservationChart v-if="ready && rows.length" :rows="rows" />
        <Empty v-else auto :description="ready ? '暂无内容' : '加载中'" />
    </div>
</template>

<script>
import Empty from '@/components/Empty'
import ObservationChart from './ObservationChart'

export default {
    name: 'IndustryPanelBody',
    components: { Empty, ObservationChart },
    props: {
        ready: { type: Boolean, default: false },
        rows: { type: Array, default: () => [] }
    }
}
</script>

<style lang="scss" scoped>
.industry-panel-body {
    flex: 1 1 auto;
    width: 100%;
    height: 100%;
    min-height: 0;
}
</style>
