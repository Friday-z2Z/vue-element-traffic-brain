<template>
    <ScreenModule title="区县市分析人员">
        <DistrictAnalysisChart class="district-analysis__chart" :data="data" :categories="categories" />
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
    data() {
        return { categories: districtCategories }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
