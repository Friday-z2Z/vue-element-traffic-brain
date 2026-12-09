<template>
    <div class="employment-stats">
        <div class="employment-stats__legend">
            <span class="employment-stats__legend-item">
                <i class="employment-stats__legend-dot is-current" />2026年
            </span>
            <span class="employment-stats__legend-item">
                <i class="employment-stats__legend-dot is-previous" />2025年
            </span>
        </div>
        <EmploymentChart class="employment-stats__chart" :data="data" />
    </div>
</template>

<script>
import EmploymentChart from './EmploymentChart'

export default {
    name: 'EmploymentStatsPanel',
    components: { EmploymentChart },
    props: {
        // 接口数据：{ categories, current, previous }，null 表示接口不可用
        data: {
            type: Object,
            default: null
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
