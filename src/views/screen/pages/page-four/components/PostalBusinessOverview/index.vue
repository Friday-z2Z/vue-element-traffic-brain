<template>
    <ScreenModule hide-icon title="业务总览" gap="8px" fill class="postal-business-overview">
        <template #extra>
            <span class="industry-extra">邮政业务总量 / 快递业务量</span>
        </template>
        <MetricGrid :items="items" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import MetricGrid from '../industryWidgets/MetricGrid'
import { items } from './data'

export default {
    name: 'PostalBusinessOverview',
    components: { ScreenModule, MetricGrid },
    data() {
        return { items }
    }
}
</script>

<style lang="scss" scoped>
@import '../industryWidgets/more.scss';

.postal-business-overview {
    width: 100%;
    height: 100%;
    min-height: 0;
}
</style>
