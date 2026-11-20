<template>
    <div class="intercity-analysis">
        <div class="intercity-analysis__stats">
            <div class="intercity-analysis__stat">
                <span class="intercity-analysis__stat-label">客运量</span>
                <div class="intercity-analysis__stat-value">
                    {{ data.passenger }}<em>万/人次</em>
                </div>
            </div>
            <div class="intercity-analysis__stat">
                <span class="intercity-analysis__stat-label">周转量</span>
                <div class="intercity-analysis__stat-value">
                    {{ data.turnover }}<em>万/人次公里</em>
                </div>
            </div>
        </div>

        <div class="intercity-analysis__chart">
            <IntercityAnalysisChart :rows="data.rows" />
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
