<template>
    <ScreenModule title="从业人员" fill>
        <template #extra>
            <ScreenSegmenter
                v-model="viewType"
                :options="viewOptions"
                variant="flat"
                track-bg="#fff"
                track-border="1px solid #BCDAFF"
                track-radius="4px"
                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                class="repair-staff__tabs"
            />
        </template>

        <div class="repair-staff__chart">
            <RepairTrendChart v-if="viewType === 'trend'" :values="trend" height="100%" />
            <div v-else class="repair-staff__empty">类型占比内容待接入</div>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import RepairTrendChart from '../RepairTrendChart'
import { staffTrend } from './data'

export default {
    name: 'RepairStaff',
    components: { ScreenModule, ScreenSegmenter, RepairTrendChart },
    data() {
        return {
            trend: staffTrend,
            viewType: 'trend',
            viewOptions: [
                { value: 'trend', label: '月度趋势图' },
                { value: 'type', label: '类型占比' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
