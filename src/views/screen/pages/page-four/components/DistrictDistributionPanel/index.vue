<template>
    <ScreenPanel class="district-distribution" title="区县企业分布">
        <div class="district-distribution__rows">
            <div
                v-for="(item, index) in districts"
                :key="item.rank"
                class="district-distribution__row"
            >
                <span :class="['district-distribution__rank', rankClass(item.rank)]">{{ item.rank }}</span>
                <span class="district-distribution__name">{{ item.name }}</span>
                <div class="district-distribution__track">
                    <div
                        class="district-distribution__fill"
                        :style="barWidthGrowStyle(barWidth(item.value), index)"
                    />
                </div>
                <span class="district-distribution__value">{{ item.value }}</span>
                <span :class="['district-distribution__trend', `is-${item.tone}`]">{{ item.trend }}</span>
            </div>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import { getDistrictRows } from './data'

export default {
    name: 'DistrictDistributionPanel',
    components: { ScreenPanel },
    mixins: [BarGrowInMixin],
    props: {
        industry: {
            type: String,
            default: 'road'
        }
    },
    computed: {
        districts() {
            return getDistrictRows(this.industry)
        },
        maxValue() {
            return Math.max(...this.districts.map(item => item.value))
        }
    },
    methods: {
        rankClass(rank) {
            if (rank <= 3) return `is-top${rank}`
            return ''
        },
        barWidth(value) {
            return Math.round((value / this.maxValue) * 100)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
