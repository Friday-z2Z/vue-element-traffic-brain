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

export default {
    name: 'RegionFilters',
    components: { YearPicker, ScreenSegmenter },
    data() {
        return {
            types: chartTypes,
            active: 'pie'
        }
    },
    methods: {
        handleChange(payload) {
            if (!payload || !payload.value) return
            // 内容区在另一个组件里，用全局事件总线同步视图类型
            this.$EventBus.$emit('region:view', payload.value)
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
