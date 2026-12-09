<template>
    <ScreenModule hide-icon title="仓储量统计分析" gap="6px" fill class="storage-capacity-analysis">
        <div class="storage-capacity-analysis__body">
            <PiePanel class="storage-capacity-analysis__pie" />
            <BarPanel class="storage-capacity-analysis__bar" />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import PiePanel from './PiePanel'
import BarPanel from './BarPanel'

export default {
    name: 'StorageCapacityAnalysis',
    components: {
        ScreenModule,
        PiePanel,
        BarPanel
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
