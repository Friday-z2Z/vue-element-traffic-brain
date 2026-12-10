<template>
    <div class="red-stay-rank">
        <div
            v-for="(item, index) in stayRows"
            :key="item.key"
            class="red-stay-rank__row"
            @click="handleView(item)"
        >
            <div class="red-stay-rank__head">
                <span :class="['red-stay-rank__rank', rankClass(index)]">{{ index + 1 }}</span>
                <span class="red-stay-rank__name">{{ item.name }}</span>
                <strong class="red-stay-rank__days">{{ item.days }}天</strong>
            </div>
            <div class="red-stay-rank__track">
                <div
                    class="red-stay-rank__fill"
                    :style="barWidthGrowStyle(barWidth(item.days), index)"
                />
            </div>
        </div>
    </div>
</template>

<script>
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'

export default {
    name: 'RedStayRankPanel',
    mixins: [BarGrowInMixin],
    props: {
        // 接口数据：[{ key, name, days }]，空数组表示无数据
        rows: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        stayRows() {
            return this.rows || []
        },
        maxDays() {
            return Math.max(...this.stayRows.map(item => Number(item.days) || 0), 1)
        }
    },
    methods: {
        rankClass(index) {
            return index < 3 ? `is-top${index + 1}` : ''
        },
        barWidth(value) {
            return Math.round(((Number(value) || 0) / this.maxDays) * 100)
        },
        handleView(item) {
            this.$emit('view', item)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
