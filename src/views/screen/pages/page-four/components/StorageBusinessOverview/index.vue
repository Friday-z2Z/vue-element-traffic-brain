<template>
    <ScreenModule hide-icon title="业务总览" gap="8px" fill class="storage-business-overview">
        <template #extra>
            <span class="industry-extra">仓储量 / 操作量</span>
        </template>
        <MetricGrid :items="items" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import MetricGrid from '../industryWidgets/MetricGrid'
import { items } from './data'

export default {
    name: 'StorageBusinessOverview',
    components: { ScreenModule, MetricGrid },
    data() {
        return { items }
    }
}
</script>

<style lang="scss" scoped>
@import '../industryWidgets/more.scss';

.storage-business-overview {
    width: 100%;
    height: 100%;
    min-height: 0;
}
</style>
