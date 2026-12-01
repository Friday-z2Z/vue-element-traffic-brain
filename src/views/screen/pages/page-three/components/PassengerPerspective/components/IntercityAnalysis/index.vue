<template>
    <div class="intercity-analysis">
        <div :class="['intercity-analysis__stats', data.stats.length === 1 ? 'is-single' : (data.stats.length === 3 ? 'is-triple' : 'is-double')]">
            <div v-for="stat in data.stats" :key="stat.label" class="intercity-analysis__stat">
                <span class="intercity-analysis__stat-label">{{ stat.label }}</span>
                <div class="intercity-analysis__stat-value">
                    {{ stat.value }}<em>{{ stat.unit }}</em>
                </div>
            </div>
        </div>

        <div class="intercity-analysis__chart">
            <IntercityAnalysisChart
                :mode="data.mode"
                :rows="data.rows"
                :line="data.line"
                :max="data.chartMax"
            />
        </div>
    </div>
</template>

<script>
import IntercityAnalysisChart from './Chart'

export default {
    name: 'IntercityAnalysis',
    components: { IntercityAnalysisChart },
    props: {
        data: {
            type: Object,
            required: true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
