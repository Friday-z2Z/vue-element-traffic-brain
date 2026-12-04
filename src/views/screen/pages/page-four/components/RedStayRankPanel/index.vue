<template>
    <div class="red-stay-rank">
        <div v-for="(item, index) in stayRows" :key="item.key" class="red-stay-rank__row">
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
import { stayRows } from './data'

const maxDays = Math.max(...stayRows.map(item => item.days))

export default {
    name: 'RedStayRankPanel',
    mixins: [BarGrowInMixin],
    data() {
        return {
            stayRows
        }
    },
    methods: {
        rankClass(index) {
            return index < 3 ? `is-top${index + 1}` : ''
        },
        barWidth(value) {
            return Math.round((value / maxDays) * 100)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
