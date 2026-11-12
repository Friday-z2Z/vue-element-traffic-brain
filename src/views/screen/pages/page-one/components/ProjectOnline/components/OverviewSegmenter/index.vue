<template>
    <ScreenSegmenter
        v-model="active"
        :options="options"
        block
        class="overview-segmenter"
        @change="handleChange"
    />
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'

// 设计稿中的四个筛选胶囊，count 渲染为数字徽标
const options = [
    { label: '全部项目', value: 'all', count: 39 },
    { label: '续建', value: 'continued', count: 27 },
    { label: '促开工', value: 'starting', count: 9 },
    { label: '促开工转在建', value: 'toBuilding', count: 3 }
]

export default {
    name: 'OverviewSegmenter',
    components: { ScreenSegmenter },
    data() {
        return {
            options,
            active: 'all'
        }
    },
    methods: {
        handleChange(payload) {
            this.$emit('change', payload)
        }
    }
}
</script>
