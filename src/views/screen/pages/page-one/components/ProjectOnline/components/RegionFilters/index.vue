<template>
    <div class="region-filters">
        <ScreenSegmenter
            v-model="active"
            :options="types"
            variant="flat"
            track-bg="#fff"
            track-border="1px solid #BCDAFF"
            track-radius="4px"
            track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
            @change="handleChange"
        />
        <YearPicker />
    </div>
</template>

<script>
import YearPicker from '../YearPicker'
import { chartTypes } from '../RegionContent/region'
import { ScreenSegmenter } from '@/views/screen/components'
import { filterState } from '../../filterStore'

export default {
    name: 'RegionFilters',
    components: { YearPicker, ScreenSegmenter },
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
    },
    methods: {
        handleChange(payload) {
            if (!payload || !payload.value) return
            filterState.viewType = payload.value
        }
    }
}
</script>

<style lang="scss" scoped>
.region-filters {
    display: flex;
    align-items: center;
    gap: 8px;
}
</style>
