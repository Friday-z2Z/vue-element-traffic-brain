<template>
    <div class="enterprise-warning-ranking">
        <el-scrollbar class="enterprise-warning-ranking__scroll" wrap-class="scrollbar-wrapper">
            <ul class="enterprise-warning-ranking__list">
                <li
                    v-for="(item, index) in rankedWarnings"
                    :key="item.name"
                    :class="['enterprise-warning-ranking__row', `is-${item.tone}`, { 'is-top3': item.rank <= 3 }]"
                >
                    <span class="enterprise-warning-ranking__rank">{{ item.rank }}</span>
                    <span class="enterprise-warning-ranking__name">{{ item.name }}</span>
                    <span class="enterprise-warning-ranking__track">
                        <i :style="barGrowStyle(item.barWidth, index)" />
                    </span>
                    <strong class="enterprise-warning-ranking__value">{{ item.value }}</strong>
                    <span class="enterprise-warning-ranking__percent">{{ item.percent }}%</span>
                </li>
            </ul>
        </el-scrollbar>
    </div>
</template>

<script>
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import { enterpriseWarnings } from './ranking'

export default {
    name: 'EnterpriseWarningRanking',
    mixins: [BarGrowInMixin],
    data() {
        return {
            warnings: enterpriseWarnings
        }
    },
    computed: {
        rankedWarnings() {
            const max = Math.max(...this.warnings.map(item => item.value))
            return this.warnings.map(item => ({
                ...item,
                barWidth: Math.round((item.value / max) * 78)
            }))
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
