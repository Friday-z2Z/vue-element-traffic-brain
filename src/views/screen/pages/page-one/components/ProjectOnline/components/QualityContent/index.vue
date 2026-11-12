<template>
    <div class="quality-content">
        <div class="quality-content__stats">
            <div v-for="stat in stats" :key="stat.key" class="quality-content__stat">
                <span class="quality-content__stat-label">{{ stat.label }}</span>
                <span class="quality-content__stat-value">{{ stat.value }}<em>{{ stat.unit }}</em></span>
            </div>
        </div>

        <div class="quality-content__chart">
            <div class="quality-content__chart-title">试验检测直报（按月）</div>
            <QualityChart />
        </div>

        <div class="quality-content__inspects">
            <div v-for="item in inspections" :key="item.key" class="quality-content__inspect">
                <span class="quality-content__inspect-label">{{ item.label }}</span>
                <span class="quality-content__inspect-value">{{ item.value }}<em>{{ item.unit }}</em></span>
            </div>
        </div>
    </div>
</template>

<script>
import QualityChart from './QualityChart'
import { stats, inspections } from './quality'

export default {
    name: 'QualityContent',
    components: { QualityChart },
    data() {
        return {
            stats,
            inspections
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
