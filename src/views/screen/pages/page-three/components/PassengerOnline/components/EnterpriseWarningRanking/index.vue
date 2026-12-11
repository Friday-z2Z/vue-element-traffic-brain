<template>
    <div class="enterprise-warning-ranking">
        <el-scrollbar class="enterprise-warning-ranking__scroll" wrap-class="scrollbar-wrapper">
            <ul class="enterprise-warning-ranking__list">
                <li
                    v-for="(item, index) in rankedWarnings"
                    :key="item.enterpriseId || item.rank"
                    :class="['enterprise-warning-ranking__row', `is-${item.tone}`, { 'is-top3': item.rank <= 3 }]"
                    @click="$emit('open', { title: item.name, company: item.name === '-' ? '' : item.name, enterpriseId: item.enterpriseId, scope: '所属企业' })"
                >
                    <span class="enterprise-warning-ranking__rank">{{ item.rank }}</span>
                    <span class="enterprise-warning-ranking__name">{{ item.name }}</span>
                    <span class="enterprise-warning-ranking__track">
                        <i :style="barGrowStyle(item.barWidth, index)" />
                    </span>
                    <strong class="enterprise-warning-ranking__value">{{ item.value }}</strong>
                    <span class="enterprise-warning-ranking__percent">{{ item.percent }}{{ item.percent === '-' ? '' : '%' }}</span>
                </li>
            </ul>
        </el-scrollbar>
    </div>
</template>

<script>
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'

export default {
    name: 'EnterpriseWarningRanking',
    mixins: [BarGrowInMixin],
    props: {
        warnings: { type: Array, default: () => [] }
    },
    computed: {
        rankedWarnings() {
            const max = Math.max(1, ...this.warnings.map(item => item.value || 0))
            return this.warnings.map(item => ({
                ...item,
                barWidth: Math.round(((item.value || 0) / max) * 78)
            }))
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
