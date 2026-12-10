<template>
    <ScreenModule hide-icon title="仓储量统计分析" fill class="storage-capacity-analysis">
        <div class="storage-capacity-analysis__body">
            <PiePanel class="storage-capacity-analysis__pie" :records="records" />
            <BarPanel class="storage-capacity-analysis__bar" :records="records" />
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule } from '@/views/screen/components'
import PiePanel from './PiePanel'
import BarPanel from './BarPanel'

export default {
    name: 'StorageCapacityAnalysis',
    components: {
        ScreenModule,
        PiePanel,
        BarPanel
    },
    mixins: [industryRecords]
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
