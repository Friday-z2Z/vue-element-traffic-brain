<template>
    <ScreenModule title="区县市分析">
        <DistrictAnalysisChart
            class="district-analysis__chart is-clickable"
            :data="data"
            :categories="categories"
            clickable
            @pick="$emit('pick', $event)"
        />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import DistrictAnalysisChart from './Chart'
import { districtCategories } from '../../data'

export default {
    name: 'DistrictAnalysis',
    components: { ScreenModule, DistrictAnalysisChart },
    props: {
        data: {
            type: Object,
            required: true
        }
    },
    computed: {
        categories() {
            return (this.data && this.data.categories && this.data.categories.length)
                ? this.data.categories
                : districtCategories
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
