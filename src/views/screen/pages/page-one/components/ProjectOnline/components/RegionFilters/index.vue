<template>
    <ScreenFilterBar class="region-filters">
        <OverviewSegmenter
            v-model="active"
            :options="types"
            variant="flat"
            track-bg="#fff"
            track-border="1px solid #BCDAFF"
            track-radius="4px"
            track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
        />
        <YearPicker />
    </ScreenFilterBar>
</template>

<script>
import { ScreenFilterBar } from '@/views/screen/components'
import OverviewSegmenter from '../OverviewSegmenter'
import YearPicker from '../YearPicker'
import { chartTypes } from '../RegionContent/region'
import { filterState } from '../../filterStore'

export default {
    name: 'RegionFilters',
    components: { ScreenFilterBar, OverviewSegmenter, YearPicker },
    data() {
        return {
            types: chartTypes
        }
    },
    computed: {
        // 切换饼图/柱状图：直接读写区域占比面板共享状态
        active: {
            get() {
                return filterState.viewType
            },
            set(val) {
                filterState.viewType = val
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.region-filters {
    flex: 0 0 auto;
}
</style>
