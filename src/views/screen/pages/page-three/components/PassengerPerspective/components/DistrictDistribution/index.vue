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
import { getCurrentYear } from '@/views/screen/utils/date'

// 年度口径相对月度的区县权重：让柱状长度与细分占比都随周期切换明显变化
const ANNUAL_DISTRICT_FACTORS = [1.16, 0.92, 1.08, 0.86, 1.14, 0.96, 1.05, 0.9, 1.2, 1.0]
const ANNUAL_SEGMENT_FACTORS = [1.12, 0.9, 1.06, 0.96, 1.18, 0.88, 1.02]

export default {
    name: 'DistrictDistribution',
    components: { DistrictAnalysisChart },
    props: {
        period: { type: String, default: 'month' },
        year: { type: [String, Number], default: undefined }
    },
    data() {
        return {
            categories: districtCategories
        }
    },
    computed: {
        effectiveYear() {
            return this.year || getCurrentYear()
        },
        data() {
            const base = tabData.staff
            const isYear = this.period === 'year'
            const diff = Math.max(0, Number(getCurrentYear()) - Number(this.effectiveYear))
            const yearFactor = isYear ? Math.max(0.6, 1 - diff * 0.06) : 1
            const districts = base.districts.map((item, index) => {
                const factor = yearFactor * (isYear ? ANNUAL_DISTRICT_FACTORS[index] : 1)
                const total = Math.round(item.total * factor)
                const segments = item.segments.map((part, segmentIndex) => ({
                    ...part,
                    value: Math.round(part.value * factor * (isYear ? ANNUAL_SEGMENT_FACTORS[segmentIndex] : 1))
                }))
                const sum = segments.reduce((acc, part) => acc + part.value, 0)
                if (sum !== total && segments.length) {
                    const largest = segments.reduce((max, part) => part.value > max.value ? part : max, segments[0])
                    largest.value += total - sum
                }
                return { ...item, total, segments }
            })
            return { districts, unit: base.unit }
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
