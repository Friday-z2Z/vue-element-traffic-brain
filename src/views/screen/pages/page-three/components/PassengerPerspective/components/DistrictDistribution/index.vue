<template>
    <DistrictAnalysisChart
        class="district-distribution__chart"
        :data="data"
        :categories="categories"
        detail-tooltip
    />
</template>

<script>
// 复用「客运车船在线 - 区县市分析」的堆叠条形图：数据口径与设计图完全一致
import DistrictAnalysisChart from '@/views/screen/pages/page-three/components/PassengerOnline/components/DistrictAnalysis/Chart'
import { districtCategories, tabData } from '@/views/screen/pages/page-three/components/PassengerOnline/data'

export default {
    name: 'DistrictDistribution',
    components: { DistrictAnalysisChart },
    data() {
        return {
            categories: districtCategories,
            data: { districts: tabData.staff.districts, unit: tabData.staff.unit }
        }
    }
}
</script>

<style lang="scss" scoped>
.district-distribution__chart {
    flex: 1 1 auto;
    min-height: 0;
}
</style>
