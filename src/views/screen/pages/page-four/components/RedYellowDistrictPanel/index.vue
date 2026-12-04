<template>
    <div class="red-yellow-district">
        <div
            v-for="(item, index) in districtRows"
            :key="item.key"
            class="red-yellow-district__row"
        >
            <span class="red-yellow-district__label">{{ item.label }}</span>
            <div class="red-yellow-district__track">
                <div
                    class="red-yellow-district__fill"
                    :style="barWidthGrowStyle(barWidth(item.value), index)"
                />
            </div>
            <strong class="red-yellow-district__value">{{ item.value }}</strong>
        </div>
    </div>
</template>

<script>
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import { districtRows } from './data'

const maxValue = Math.max(...districtRows.map(item => item.value))

export default {
    name: 'RedYellowDistrictPanel',
    mixins: [BarGrowInMixin],
    data() {
        return {
            districtRows
        }
    },
    methods: {
        barWidth(value) {
            return Math.round((value / maxValue) * 100)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
