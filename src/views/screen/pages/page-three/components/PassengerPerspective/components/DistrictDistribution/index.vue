<template>
    <DistrictAnalysisChart
        class="district-distribution__chart"
        :data="chartData"
        :categories="categories"
        detail-tooltip
    />
</template>

<script>
import DistrictAnalysisChart from '@/views/screen/pages/page-three/components/PassengerOnline/components/DistrictAnalysis/Chart'

export default {
    name: 'DistrictDistribution',
    components: { DistrictAnalysisChart },
    props: {
        chartData: {
            type: Object,
            default: () => ({ districts: [], categories: [], unit: '人次' })
        }
    },
    computed: {
        categories() {
            return (this.chartData && this.chartData.categories) || []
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
