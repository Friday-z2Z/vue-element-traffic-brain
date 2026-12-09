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

export default {
    name: 'RedYellowDistrictPanel',
    mixins: [BarGrowInMixin],
    props: {
        // 接口数据：[{ key, label, value }]，空数组表示无数据
        rows: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        districtRows() {
            return this.rows || []
        },
        maxValue() {
            return Math.max(...this.districtRows.map(item => Number(item.value) || 0), 1)
        }
    },
    methods: {
        barWidth(value) {
            return Math.round(((Number(value) || 0) / this.maxValue) * 100)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
