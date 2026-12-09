<template>
    <ScreenModule :title="data.districtTitle">
        <DistrictAnalysisChart v-if="data.districts.length" class="district-analysis__chart" :data="data" :categories="data.categories" />
        <Empty v-else auto />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import Empty from '@/components/Empty'
import DistrictAnalysisChart from './Chart'

export default {
    name: 'DistrictAnalysis',
    components: { ScreenModule, Empty, DistrictAnalysisChart },
    props: {
        data: {
            type: Object,
            required: true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
