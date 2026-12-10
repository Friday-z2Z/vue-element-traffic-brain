<template>
    <ScreenPanel fill mode="sub" title="运行分析" class="shared-bike-right">
        <template #extra>
            <ScreenSegmenter
                v-model="activeType"
                variant="flat"
                track-bg="#fff"
                track-border="1px solid #BCDAFF"
                track-radius="4px"
                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                :options="typeOptions"
            />
        </template>
        <TopicQueryBar class="shared-bike-right__filters" />
        <OrderTrend class="shared-bike-right__order" :active-type="activeType" />
        <MileageTrend class="shared-bike-right__mileage" :active-type="activeType" />
        <MileageDistrict class="shared-bike-right__district" :active-type="activeType" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenSegmenter } from '@/views/screen/components'
import TopicQueryBar from '../TopicQueryBar'
import OrderTrend from './components/OrderTrend'
import MileageTrend from './components/MileageTrend'
import MileageDistrict from './components/MileageDistrict'

const typeOptions = [
    { label: '总数', value: 'total' },
    { label: '单车', value: 'bike' },
    { label: '电单车', value: 'electric' }
]

export default {
    name: 'SharedBikeRight',
    components: { ScreenPanel, ScreenSegmenter, TopicQueryBar, OrderTrend, MileageTrend, MileageDistrict },
    data() {
        return {
            activeType: 'total',
            typeOptions
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
